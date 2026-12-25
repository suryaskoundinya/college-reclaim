"use client"

import { useState, useEffect, useMemo } from "react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import { Clock, MapPin, Plus, Search, CalendarDays, CalendarX, Users, X } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { CardGridSkeleton, EmptyState, PageHeader } from "@/components/listing"
import { CLUBS } from "@/data/clubs"
import { DEPARTMENTS } from "@/data/departments"
import { cn } from "@/lib/utils"

interface Event {
  id: string
  title: string
  description: string
  date: string
  time: string
  venue: string
  clubOrDept: string
  contactInfo?: string | null
  imageUrl?: string | null
  createdAt: string
  postedBy: { id: string; name: string | null; email: string; role: string }
  _count: { interested: number }
}

/** Event start as a Date, using the time text when it can be read ("14:30", "2:30 PM"). */
function eventStart(e: Pick<Event, "date" | "time">) {
  const d = new Date(e.date)
  const m = (e.time || "").match(/(\d{1,2}):(\d{2})\s*(am|pm)?/i)
  if (m) {
    let h = parseInt(m[1], 10)
    if (m[3]) h = (h % 12) + (m[3].toLowerCase() === "pm" ? 12 : 0)
    d.setHours(h, parseInt(m[2], 10), 0, 0)
  } else d.setHours(23, 59, 0, 0)
  return d
}

export default function EventsPage() {
  const { status } = useSession()
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [organiser, setOrganiser] = useState("all")
  const [when, setWhen] = useState<"upcoming" | "past" | "all">("upcoming")

  useEffect(() => {
    ;(async () => {
      setLoading(true)
      try {
        const response = await fetch(`/api/events?limit=1000`)
        const data = await response.json()
        if (response.ok) setEvents(data.events || [])
        else { toast.error("Failed to fetch events"); setEvents([]) }
      } catch (error) {
        console.error("Error fetching events:", error)
        toast.error("Error loading events")
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const now = Date.now()
  const shown = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    return events
      .filter((e) => {
        const passed = eventStart(e).getTime() < now
        return (
          (when === "all" || (when === "past" ? passed : !passed)) &&
          (organiser === "all" || e.clubOrDept === organiser) &&
          (!q || [e.title, e.description, e.venue, e.clubOrDept].some((f) => f?.toLowerCase().includes(q)))
        )
      })
      .sort((a, b) => (when === "past" ? -1 : 1) * (eventStart(a).getTime() - eventStart(b).getTime()))
  }, [events, searchTerm, organiser, when, now])

  const upcomingCount = events.filter((e) => eventStart(e).getTime() >= now).length
  const hasFilters = !!searchTerm || organiser !== "all"

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="page">
        <PageHeader title="Campus events" sub="Workshops, fests and club meet-ups happening around campus.">
          {status === "authenticated" && <Button asChild><Link href="/events/new"><Plus /> Create event</Link></Button>}
        </PageHeader>

        <div className="flex flex-col lg:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-[18px] text-muted-foreground pointer-events-none" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search events, venues or clubs"
              aria-label="Search events"
              className="w-full h-11 pl-10 pr-10 rounded-xl border border-input bg-card text-[15px] text-foreground placeholder:text-muted-foreground outline-none focus:ring-[3px] focus:ring-ring/30 focus:border-ring"
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm("")} aria-label="Clear search" className="absolute right-2.5 top-1/2 -translate-y-1/2 grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-muted"><X className="size-4" /></button>
            )}
          </div>
          <div className="flex flex-col xs:flex-row gap-2">
            <div role="tablist" aria-label="When" className="inline-flex h-11 p-1 rounded-xl border border-border bg-card">
              {([["upcoming", `Upcoming${loading ? "" : ` ${upcomingCount}`}`], ["past", "Past"], ["all", "All"]] as const).map(([v, l]) => (
                <button key={v} role="tab" aria-selected={when === v} onClick={() => setWhen(v)}
                  className={cn("flex-1 px-3.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap", when === v ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
                  {l}
                </button>
              ))}
            </div>
            <Select value={organiser} onValueChange={setOrganiser}>
              <SelectTrigger className="!h-11 w-full xs:w-[200px] rounded-xl bg-card" aria-label="Club or department">
                <SelectValue placeholder="All clubs & departments" />
              </SelectTrigger>
              <SelectContent className="max-h-80">
                <SelectItem value="all">All clubs &amp; departments</SelectItem>
                <SelectGroup>
                  <SelectLabel>Clubs</SelectLabel>
                  {CLUBS.map((c: string) => <SelectItem key={`c-${c}`} value={c}>{c}</SelectItem>)}
                </SelectGroup>
                <SelectGroup>
                  <SelectLabel>Departments</SelectLabel>
                  {DEPARTMENTS.map((d: string) => <SelectItem key={`d-${d}`} value={d}>{d}</SelectItem>)}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>

        {loading ? (
          <CardGridSkeleton count={6} />
        ) : shown.length === 0 ? (
          <EmptyState
            icon={CalendarX}
            title={hasFilters ? "No events match your search" : when === "upcoming" ? "No upcoming events right now" : "No events yet"}
            text={hasFilters ? "Try another word or club, or clear the filters." : when === "upcoming" ? "Check past events, or create one for your club." : "Be the first to post an event for your campus."}
          >
            {hasFilters && <Button variant="outline" onClick={() => { setSearchTerm(""); setOrganiser("all") }}>Clear filters</Button>}
            {when === "upcoming" && !hasFilters && <Button variant="outline" onClick={() => setWhen("past")}>See past events</Button>}
            {status === "authenticated" && <Button asChild><Link href="/events/new"><Plus /> Create event</Link></Button>}
          </EmptyState>
        ) : (
          <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((e) => <EventCard key={e.id} event={e} passed={eventStart(e).getTime() < now} />)}
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}

function EventCard({ event, passed }: { event: Event; passed: boolean }) {
  const d = new Date(event.date)
  const day = d.toLocaleDateString("en-IN", { day: "numeric" })
  const mon = d.toLocaleDateString("en-IN", { month: "short" }).toUpperCase()
  return (
    <Link href={`/events/${event.id}`} className={cn("group surface overflow-hidden flex flex-col h-full transition-shadow hover:shadow-lg hover:shadow-black/5", passed && "opacity-75")}>
      <div className="relative">
        {event.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={event.imageUrl} alt="" loading="lazy" className="w-full aspect-[16/9] object-cover transition-transform duration-300 group-hover:scale-[1.02]" />
        ) : (
          <div className="aspect-[16/9] grid place-items-center bg-accent text-accent-foreground/50"><CalendarDays className="size-10" strokeWidth={1.4} /></div>
        )}
        <div className="absolute left-3 top-3 w-12 rounded-xl bg-card text-center shadow-sm overflow-hidden">
          <div className="bg-primary text-primary-foreground text-[10px] font-bold tracking-wider py-0.5">{mon}</div>
          <div className="text-lg font-semibold leading-8 text-foreground">{day}</div>
        </div>
        {passed && <span className="absolute right-3 top-3 h-6 px-2 inline-flex items-center rounded-full text-xs font-semibold bg-card/90 text-muted-foreground shadow-sm">Ended</span>}
      </div>
      <div className="flex flex-col flex-1 p-4">
        <p className="text-xs font-semibold text-primary truncate">{event.clubOrDept}</p>
        <h3 className="mt-1 font-semibold text-[17px] leading-snug text-foreground break-words group-hover:text-primary">{event.title}</h3>
        <p className="mt-1.5 text-sm text-muted-foreground line-clamp-2 break-words">{event.description}</p>
        <dl className="mt-3 space-y-1.5 text-sm text-foreground/80">
          <div className="flex items-center gap-2"><Clock className="size-4 shrink-0 text-muted-foreground" />
            <dd>{d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })} · {event.time}</dd></div>
          <div className="flex items-start gap-2"><MapPin className="size-4 mt-0.5 shrink-0 text-muted-foreground" /><dd className="break-words">{event.venue}</dd></div>
        </dl>
        <div className="mt-auto pt-4 flex items-center justify-between text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5"><Users className="size-3.5" /> {event._count?.interested || 0} interested</span>
          <span className="font-semibold text-primary">View details →</span>
        </div>
      </div>
    </Link>
  )
}
