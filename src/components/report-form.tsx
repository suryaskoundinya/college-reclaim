"use client"

import { useState, useRef, useEffect, useMemo } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, ImagePlus, MapPin, Phone, X, PackageSearch, PackageCheck, CalendarDays, Info } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loading } from "@/components/ui/loading"
import { Skeleton } from "@/components/ui/skeleton"
import { Navbar } from "@/components/navbar"
import { CATEGORIES, TypeTag, categoryOf } from "@/components/listing"
import { locations } from "@/data/locations"
import { cn } from "@/lib/utils"

const MAX_MB = 10

export function ReportForm({ type }: { type: "lost" | "found" }) {
  const lost = type === "lost"
  const { status } = useSession()
  const router = useRouter()
  const [form, setForm] = useState({ title: "", description: "", category: "", location: "", date: "", time: "", contactPhone: "" })
  const [photo, setPhoto] = useState<File | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [touched, setTouched] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const preview = useMemo(() => (photo ? URL.createObjectURL(photo) : null), [photo])
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  useEffect(() => {
    if (status === "unauthenticated") {
      toast.error(`Please sign in to report a ${type} item`)
      router.push("/auth/signin")
    }
  }, [status, router, type])

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="page max-w-3xl py-10 space-y-4">
          <Skeleton className="h-8 w-64" /><Skeleton className="h-4 w-80" />
          <Skeleton className="h-64 w-full rounded-2xl" /><Skeleton className="h-48 w-full rounded-2xl" />
        </div>
      </div>
    )
  }
  if (status === "unauthenticated") return null

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value })
  const missing = {
    title: !form.title.trim(),
    category: !form.category,
    description: form.description.trim().length < 10,
    location: !form.location.trim(),
    date: !form.date,
    contactPhone: !form.contactPhone.trim(),
  }
  const show = (k: keyof typeof missing) => touched && missing[k]

  const pickPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ""
    if (!f) return
    if (!f.type.startsWith("image/")) return toast.error("Please choose a picture file")
    if (f.size > MAX_MB * 1024 * 1024) return toast.error(`That picture is over ${MAX_MB} MB. Please pick a smaller one.`)
    setPhoto(f)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (Object.values(missing).some(Boolean)) {
      toast.error("Please fill in the highlighted fields")
      document.querySelector<HTMLElement>("[aria-invalid=true]")?.focus()
      return
    }
    setIsSubmitting(true)
    try {
      let imageUrl: string | undefined
      if (photo) {
        const fd = new FormData()
        fd.append("file", photo)
        const up = await fetch("/api/upload", { method: "POST", body: fd })
        if (up.ok) imageUrl = (await up.json()).url
        else toast.error("The photo couldn't be uploaded, so the post was saved without it.")
      }
      const dateTime = `${form.date}T${form.time || "00:00"}:00Z`
      const response = await fetch(lost ? "/api/lost-items" : "/api/found-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description.trim(),
          category: form.category,
          location: form.location.trim(),
          [lost ? "dateLost" : "dateFound"]: dateTime,
          contactPhone: form.contactPhone.trim(),
          imageUrl,
        }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Failed to report item")
      toast.success(lost ? "Your lost item is posted. We hope it turns up soon!" : "Thanks! Your found item is posted.", { duration: 5000 })
      setTimeout(() => { window.location.href = "/search" }, 1200)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to report item")
      setIsSubmitting(false)
    }
  }

  const cat = form.category ? categoryOf(form.category) : null

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="page max-w-5xl pb-16">
        <div className="pt-6 sm:pt-8">
          <Link href="/search" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" /> Lost &amp; Found
          </Link>
          <div className="mt-4 flex items-center gap-3">
            <span className={cn("grid size-11 place-items-center rounded-xl", lost ? "tag-lost" : "tag-found")}>
              {lost ? <PackageSearch className="size-5" /> : <PackageCheck className="size-5" />}
            </span>
            <div>
              <h1 className="page-title">{lost ? "Report a lost item" : "Report a found item"}</h1>
              <p className="text-sm text-muted-foreground">
                {lost ? "The more detail you add, the easier it is for someone to recognise it." : "Thanks for helping! Describe it so the owner can recognise it."}
              </p>
            </div>
          </div>
          <div className="mt-3 inline-flex items-center gap-1 text-sm text-muted-foreground">
            Wrong form?
            <Link href={lost ? "/report/found" : "/report/lost"} className="font-medium text-primary hover:underline">
              {lost ? "I found something instead" : "I lost something instead"}
            </Link>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] items-start">
          <div className="space-y-5">
            <Section n={1} title="What is it?">
              <Field label="Item name" htmlFor="title" error={show("title") && "Give the item a short name"}>
                <Input id="title" placeholder={lost ? "e.g. Black leather wallet" : "e.g. Blue water bottle"} value={form.title} onChange={set("title")} aria-invalid={show("title")} className="h-11" maxLength={80} />
              </Field>

              <div className="space-y-2">
                <Label>Category</Label>
                <div role="radiogroup" aria-label="Category" className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {CATEGORIES.map(({ value, label, icon: Icon }) => (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={form.category === value}
                      onClick={() => setForm({ ...form, category: value })}
                      className={cn(
                        "flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-medium transition-colors",
                        form.category === value ? "border-primary bg-accent text-accent-foreground ring-1 ring-primary" : "border-border bg-card text-muted-foreground hover:text-foreground hover:border-foreground/20"
                      )}
                    >
                      <Icon className="size-5" /> {label}
                    </button>
                  ))}
                </div>
                {show("category") && <ErrorText>Pick the closest category</ErrorText>}
              </div>

              <Field label="Description" htmlFor="description" hint={`${form.description.trim().length}/10 characters minimum`}
                error={show("description") && "Add a few more details (at least 10 characters)"}>
                <Textarea id="description" rows={4} className="resize-none" value={form.description} onChange={set("description")} aria-invalid={show("description")}
                  placeholder="Colour, brand, stickers, what was inside… anything that helps identify it." />
              </Field>
            </Section>

            <Section n={2} title={lost ? "Where and when did you lose it?" : "Where and when did you find it?"}>
              <Field label="Place" htmlFor="location" hint="Pick a suggestion or type the exact spot." error={show("location") && "Tell us where"}>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                  <Input id="location" list="campus-places" placeholder="e.g. Library 2nd floor, near the printers" value={form.location} onChange={set("location")} aria-invalid={show("location")} className="pl-10 h-11" />
                  <datalist id="campus-places">{locations.map((l) => <option key={l.id} value={l.label} />)}</datalist>
                </div>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Date" htmlFor="date" error={show("date") && "Choose a date"}>
                  <Input id="date" type="date" value={form.date} onChange={set("date")} max={new Date().toISOString().split("T")[0]} aria-invalid={show("date")} className="h-11" />
                </Field>
                <Field label={<>Time <span className="font-normal text-muted-foreground">(optional)</span></>} htmlFor="time">
                  <Input id="time" type="time" value={form.time} onChange={set("time")} className="h-11" />
                </Field>
              </div>
            </Section>

            <Section n={3} title="Photo and contact">
              <div className="space-y-2">
                <Label>Photo <span className="font-normal text-muted-foreground">(optional, recommended)</span></Label>
                <input ref={fileInputRef} type="file" accept="image/*" onChange={pickPhoto} className="hidden" />
                {preview ? (
                  <div className="relative overflow-hidden rounded-xl border border-border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={preview} alt="Selected photo" className="w-full max-h-72 object-cover" />
                    <div className="absolute right-2 top-2 flex gap-2">
                      <Button type="button" size="sm" variant="outline" onClick={() => fileInputRef.current?.click()}>Change</Button>
                      <Button type="button" size="icon" variant="outline" className="size-9" aria-label="Remove photo" onClick={() => setPhoto(null)}><X /></Button>
                    </div>
                  </div>
                ) : (
                  <button type="button" onClick={() => fileInputRef.current?.click()}
                    className="w-full rounded-xl border-2 border-dashed border-border bg-muted/40 px-4 py-8 text-center hover:border-primary/50 hover:bg-accent/40 transition-colors">
                    <ImagePlus className="mx-auto size-8 text-muted-foreground" strokeWidth={1.6} />
                    <span className="mt-2 block font-medium text-foreground">Add a photo</span>
                    <span className="block text-xs text-muted-foreground">JPG or PNG, up to {MAX_MB} MB</span>
                  </button>
                )}
              </div>

              <Field label="Phone number" htmlFor="contactPhone" hint="Shown only to signed-in students so they can reach you." error={show("contactPhone") && "Add a number people can reach you on"}>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                  <Input id="contactPhone" type="tel" inputMode="tel" autoComplete="tel" placeholder="e.g. 98765 43210" value={form.contactPhone} onChange={set("contactPhone")} aria-invalid={show("contactPhone")} className="pl-10 h-11" />
                </div>
              </Field>
            </Section>

            <Button type="submit" disabled={isSubmitting} className="w-full h-12 text-base lg:hidden">
              {isSubmitting ? <><Loading size="sm" /> Posting…</> : lost ? "Post lost item" : "Post found item"}
            </Button>
          </div>

          {/* Live preview */}
          <aside className="hidden lg:block sticky top-24 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Preview</p>
            <div className="surface overflow-hidden">
              <div className="relative">
                {preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview} alt="" className="w-full aspect-[4/3] object-cover" />
                ) : (
                  <div className="aspect-[4/3] grid place-items-center bg-muted text-muted-foreground/50">
                    {cat ? <cat.icon className="size-10" strokeWidth={1.4} /> : <ImagePlus className="size-10" strokeWidth={1.4} />}
                  </div>
                )}
                <TypeTag type={type} className="absolute left-3 top-3 shadow-sm" />
              </div>
              <div className="p-4">
                {cat && <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><cat.icon className="size-3.5" />{cat.label}</p>}
                <p className={cn("mt-1 font-semibold leading-snug", form.title ? "text-foreground" : "text-muted-foreground/60")}>{form.title || "Item name"}</p>
                <p className={cn("mt-1 text-sm line-clamp-3", form.description ? "text-muted-foreground" : "text-muted-foreground/50")}>{form.description || "Description"}</p>
                <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                  <p className="flex items-center gap-2"><MapPin className="size-4" /><span className="truncate">{form.location || "Place"}</span></p>
                  <p className="flex items-center gap-2"><CalendarDays className="size-4" />{form.date ? new Date(form.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Date"}</p>
                </div>
              </div>
            </div>
            <Button type="submit" disabled={isSubmitting} className="w-full h-11">
              {isSubmitting ? <><Loading size="sm" /> Posting…</> : lost ? "Post lost item" : "Post found item"}
            </Button>
            <p className="flex gap-2 text-xs text-muted-foreground">
              <Info className="size-4 shrink-0" />
              {lost ? "Tip: check Lost & Found first. Someone may already have posted it." : "Tip: if you handed it to the admin office, mention that in the description."}
            </p>
          </aside>
        </form>
      </main>
    </div>
  )
}

function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="surface p-5 sm:p-6">
      <h2 className="flex items-center gap-2.5 font-semibold text-foreground">
        <span className="grid size-6 place-items-center rounded-full bg-primary text-[12px] font-bold text-primary-foreground">{n}</span>
        {title}
      </h2>
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  )
}

function Field({ label, htmlFor, hint, error, children }: { label: React.ReactNode; htmlFor: string; hint?: string; error?: string | false; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error ? <ErrorText>{error}</ErrorText> : hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  )
}

function ErrorText({ children }: { children: React.ReactNode }) {
  return <p className="text-sm text-destructive">{children}</p>
}
