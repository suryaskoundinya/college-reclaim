"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import {
  PackageSearch, PackageCheck, CheckCircle2, BookOpen, Bell, MessageSquare, UserRound, Plus, ArrowRight, Inbox,
} from "lucide-react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { ItemTile, CardGridSkeleton, EmptyState, toItem, type Item } from "@/components/listing"
import { cn } from "@/lib/utils"

type Tab = "all" | "lost" | "found" | "books"

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [items, setItems] = useState<Item[]>([])
  const [books, setBooks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<Tab>("all")
  const uid = (session?.user as any)?.id as string | undefined

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth/signin")
  }, [status, router])

  useEffect(() => {
    if (!uid) return
    ;(async () => {
      try {
        const [l, f, b] = await Promise.all([
          fetch("/api/lost-items?limit=1000"), fetch("/api/found-items?limit=1000"), fetch("/api/books?limit=1000"),
        ])
        const lost = l.ok ? (await l.json()).items || [] : []
        const found = f.ok ? (await f.json()).items || [] : []
        const bk = b.ok ? (await b.json()).books || [] : []
        setItems([
          ...lost.filter((i: any) => i.user?.id === uid).map((i: any) => toItem(i, "lost")),
          ...found.filter((i: any) => i.user?.id === uid).map((i: any) => toItem(i, "found")),
        ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()))
        setBooks(bk.filter((x: any) => x.owner?.id === uid))
      } catch (e) {
        console.error("Error loading dashboard:", e)
      } finally {
        setLoading(false)
      }
    })()
  }, [uid])

  const stats = useMemo(() => ([
    { label: "Lost posts", value: items.filter((i) => i.type === "lost").length, icon: PackageSearch, tone: "tag-lost" },
    { label: "Found posts", value: items.filter((i) => i.type === "found").length, icon: PackageCheck, tone: "tag-found" },
    { label: "Returned", value: items.filter((i) => i.status === "RESOLVED").length, icon: CheckCircle2, tone: "bg-accent text-accent-foreground" },
    { label: "Books listed", value: books.length, icon: BookOpen, tone: "bg-accent text-accent-foreground" },
  ]), [items, books])

  if (status !== "authenticated") {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="page py-10"><CardGridSkeleton count={4} tall={false} className="grid-cols-2 lg:grid-cols-4" /></div>
      </div>
    )
  }

  const first = session.user?.name?.split(" ")[0] || "there"
  const shownItems = tab === "lost" || tab === "found" ? items.filter((i) => i.type === tab) : items

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="page">
        <header className="page-head flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Your dashboard</p>
            <h1 className="page-title mt-1">Hi, {first}</h1>
            <p className="page-sub">Everything you&apos;ve posted, in one place.</p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline"><Link href="/report/found"><PackageCheck /> Found something</Link></Button>
            <Button asChild><Link href="/report/lost"><PackageSearch /> Lost something</Link></Button>
          </div>
        </header>

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {stats.map(({ label, value, icon: Icon, tone }) => (
            <div key={label} className="surface p-4 sm:p-5">
              <span className={cn("grid size-9 place-items-center rounded-lg", tone)}><Icon className="size-[18px]" /></span>
              <p className="mt-3 text-2xl sm:text-3xl font-semibold tabular-nums text-foreground">{loading ? "–" : value}</p>
              <p className="text-sm text-muted-foreground">{label}</p>
            </div>
          ))}
        </section>

        <section className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
          {[
            { href: "/messages", label: "Messages", icon: MessageSquare },
            { href: "/notifications", label: "Notifications", icon: Bell },
            { href: "/profile", label: "Profile", icon: UserRound },
          ].map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className="surface p-4 flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-sm font-medium text-foreground hover:bg-muted transition-colors">
              <Icon className="size-5 text-muted-foreground" /> {label}
              <ArrowRight className="hidden sm:block ml-auto size-4 text-muted-foreground" />
            </Link>
          ))}
        </section>

        <section className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-xl font-semibold tracking-tight text-foreground">Your posts</h2>
            <div role="tablist" className="inline-flex h-10 p-1 rounded-xl border border-border bg-card">
              {([["all", "All"], ["lost", "Lost"], ["found", "Found"], ["books", "Books"]] as const).map(([v, l]) => (
                <button key={v} role="tab" aria-selected={tab === v} onClick={() => setTab(v)}
                  className={cn("px-3 rounded-lg text-sm font-medium transition-colors", tab === v ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
                  {l}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <CardGridSkeleton count={4} tall={false} className="grid-cols-2 lg:grid-cols-4" />
          ) : tab === "books" ? (
            books.length === 0 ? (
              <EmptyState icon={BookOpen} title="You haven't listed any books" text="Sell or rent textbooks you no longer need.">
                <Button asChild><Link href="/books/new"><Plus /> List a book</Link></Button>
              </EmptyState>
            ) : (
              <ul className="surface divide-y divide-border overflow-hidden">
                {books.map((b) => (
                  <li key={b.id}>
                    <Link href={`/books/${b.id}`} className="flex items-center gap-4 p-4 hover:bg-muted/60">
                      <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground"><BookOpen className="size-5" /></span>
                      <span className="flex-1 min-w-0">
                        <span className="block font-medium text-foreground truncate">{b.title}</span>
                        <span className="block text-sm text-muted-foreground truncate">₹{b.priceOrRent}{b.type === "RENT" ? " / month" : ""} · {b._count?.requests || 0} requests</span>
                      </span>
                      <ArrowRight className="size-4 text-muted-foreground" />
                    </Link>
                  </li>
                ))}
              </ul>
            )
          ) : shownItems.length === 0 ? (
            <EmptyState icon={Inbox} title="Nothing posted yet" text="When you report a lost or found item, it shows up here.">
              <Button asChild variant="outline"><Link href="/report/found">Report a found item</Link></Button>
              <Button asChild><Link href="/report/lost">Report a lost item</Link></Button>
            </EmptyState>
          ) : (
            <div className="grid gap-3 sm:gap-5 grid-cols-2 lg:grid-cols-4">
              {shownItems.map((item) => <ItemTile key={`${item.type}-${item.id}`} item={item} href={`/search?q=${encodeURIComponent(item.title)}`} />)}
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  )
}
