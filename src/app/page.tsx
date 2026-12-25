"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import {
  ArrowRight, Search, PackageSearch, PackageCheck, BookOpen, CalendarDays,
  Camera, MessageSquare, Handshake, Inbox,
} from "lucide-react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { CATEGORIES, ItemTile, CardGridSkeleton, EmptyState, toItem, type Item } from "@/components/listing"

const ACTIONS = [
  { href: "/report/lost", title: "I lost something", text: "Post what you lost and where. People who find it can reach you.", icon: PackageSearch, tone: "tag-lost" },
  { href: "/report/found", title: "I found something", text: "Snap a photo and say where you found it. Help it get home.", icon: PackageCheck, tone: "tag-found" },
  { href: "/search", title: "Browse everything", text: "Search every lost and found post on campus, with filters.", icon: Search, tone: "bg-accent text-accent-foreground" },
]

const STEPS = [
  { icon: Camera, title: "Post it", text: "Add a title, place, date and a photo. It takes under a minute." },
  { icon: MessageSquare, title: "Get matched", text: "Others search, spot your post and message you right here." },
  { icon: Handshake, title: "Meet and return", text: "Agree on a spot on campus and hand it over. Mark it returned." },
]

export default function Home() {
  const router = useRouter()
  const [q, setQ] = useState("")
  const [recent, setRecent] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    ;(async () => {
      try {
        const [lostRes, foundRes] = await Promise.all([fetch("/api/lost-items?limit=4"), fetch("/api/found-items?limit=4")])
        const lost = lostRes.ok ? (await lostRes.json()).items || [] : []
        const found = foundRes.ok ? (await foundRes.json()).items || [] : []
        const all = [...lost.map((i: any) => toItem(i, "lost")), ...found.map((i: any) => toItem(i, "found"))]
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 8)
        setRecent(all)
      } catch (e) {
        console.error("Error fetching recent items:", e)
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const go = (e: React.FormEvent) => {
    e.preventDefault()
    router.push(q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : "/search")
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div aria-hidden className="pointer-events-none absolute inset-0 [background:radial-gradient(60%_60%_at_50%_0%,color-mix(in_oklch,var(--primary)_12%,transparent),transparent_70%)]" />
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.35] dark:opacity-[0.15] [background-image:radial-gradient(var(--border)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
        <div className="page relative pt-14 sm:pt-20 pb-12 sm:pb-16 text-center">
          <span className="inline-flex items-center gap-2 h-7 px-3 rounded-full border border-border bg-card text-xs font-medium text-muted-foreground">
            <span className="size-1.5 rounded-full bg-found" /> Your campus lost &amp; found
          </span>
          <h1 className="mt-5 text-[2rem] leading-[1.1] sm:text-5xl md:text-6xl font-semibold tracking-tight text-foreground text-balance">
            Lost it on campus?<br className="hidden sm:block" /> <span className="text-primary">Let&apos;s get it back.</span>
          </h1>
          <p className="mt-4 sm:mt-5 text-base sm:text-lg text-muted-foreground max-w-xl mx-auto text-pretty">
            Post lost and found items, swap textbooks and find what&apos;s happening on campus, all in one place.
          </p>

          <form onSubmit={go} className="mt-7 sm:mt-8 max-w-xl mx-auto">
            <label htmlFor="hero-search" className="sr-only">Search lost and found items</label>
            <div className="flex items-center gap-2 p-1.5 pl-4 rounded-2xl border border-border bg-card shadow-lg shadow-black/[0.04] focus-within:ring-[3px] focus-within:ring-ring/30">
              <Search className="size-5 text-muted-foreground shrink-0" />
              <input
                id="hero-search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Try “black wallet” or “library”"
                className="flex-1 min-w-0 bg-transparent !bg-transparent !border-0 outline-none text-[15px] text-foreground placeholder:text-muted-foreground h-10"
              />
              <Button type="submit" className="h-10 px-4 rounded-xl">Search</Button>
            </div>
          </form>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {CATEGORIES.slice(0, 6).map(({ value, label, icon: Icon }) => (
              <Link key={value} href={`/search?category=${value}`} className="chip">
                <Icon className="size-3.5" /> {label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <main className="page">
        {/* Actions */}
        <section className="grid gap-3 sm:gap-4 sm:grid-cols-3 -mt-px pt-8 sm:pt-10" aria-label="What would you like to do?">
          {ACTIONS.map(({ href, title, text, icon: Icon, tone }) => (
            <Link key={href} href={href} className="group surface p-5 flex sm:flex-col items-start gap-4 transition-shadow hover:shadow-lg hover:shadow-black/5">
              <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${tone}`}><Icon className="size-5" /></span>
              <span className="flex-1">
                <span className="flex items-center gap-1.5 font-semibold text-foreground">
                  {title}
                  <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="mt-1 block text-sm text-muted-foreground">{text}</span>
              </span>
            </Link>
          ))}
        </section>

        {/* Recent */}
        <section className="mt-14">
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">Recently reported</h2>
              <p className="mt-1 text-sm text-muted-foreground">The latest lost and found posts on campus.</p>
            </div>
            <Button asChild variant="outline" size="sm"><Link href="/search">See all <ArrowRight /></Link></Button>
          </div>
          {loading ? (
            <CardGridSkeleton count={4} tall={false} className="grid-cols-2 lg:grid-cols-4" />
          ) : recent.length === 0 ? (
            <EmptyState icon={Inbox} title="Nothing reported yet" text="Be the first to post a lost or found item.">
              <Button asChild size="sm"><Link href="/report/found">Report a found item</Link></Button>
            </EmptyState>
          ) : (
            <div className="grid gap-3 sm:gap-5 grid-cols-2 lg:grid-cols-4">
              {recent.map((item) => <ItemTile key={`${item.type}-${item.id}`} item={item} href={`/search?q=${encodeURIComponent(item.title)}`} />)}
            </div>
          )}
        </section>

        {/* How it works */}
        <section className="mt-16">
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">How it works</h2>
          <ol className="mt-5 grid gap-3 sm:gap-4 sm:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="surface p-5">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-accent text-accent-foreground"><Icon className="size-5" /></span>
                  <span className="text-xs font-semibold text-muted-foreground">STEP {i + 1}</span>
                </div>
                <h3 className="mt-4 font-semibold text-foreground">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Community */}
        <section className="mt-16 grid gap-4 md:grid-cols-2">
          <CommunityCard
            href="/books"
            icon={BookOpen}
            title="Book exchange"
            text="Buy, sell or rent textbooks from seniors and classmates for less."
            cta="Browse books"
            tags={["Textbooks", "Rent or buy", "Student to student"]}
          />
          <CommunityCard
            href="/events"
            icon={CalendarDays}
            title="Campus events"
            text="Workshops, fests and club meet-ups. See what's on and mark your interest."
            cta="See events"
            tags={["Workshops", "Fests", "Clubs"]}
          />
        </section>
      </main>

      <Footer />
    </div>
  )
}

function CommunityCard({ href, icon: Icon, title, text, cta, tags }: { href: string; icon: React.ElementType; title: string; text: string; cta: string; tags: string[] }) {
  return (
    <Link href={href} className="group surface p-6 sm:p-7 flex flex-col transition-shadow hover:shadow-lg hover:shadow-black/5">
      <span className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground"><Icon className="size-6" /></span>
      <h3 className="mt-5 text-lg font-semibold text-foreground">{title}</h3>
      <p className="mt-1.5 text-sm text-muted-foreground">{text}</p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {tags.map((t) => <span key={t} className="h-6 px-2.5 inline-flex items-center rounded-full bg-muted text-xs font-medium text-muted-foreground">{t}</span>)}
      </div>
      <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
        {cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  )
}
