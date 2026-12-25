"use client"

import { useState, useEffect, useMemo } from "react"
import Link from "next/link"
import { Search as SearchIcon, X, SearchX, PackageSearch, PackageCheck, LayoutGrid } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CATEGORIES, ItemCard, CardGridSkeleton, EmptyState, PageHeader, toItem, type Item } from "@/components/listing"
import { cn } from "@/lib/utils"

function useDebounce<T>(value: T, delay: number): T {
  const [v, setV] = useState<T>(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return v
}

const TYPES = [
  { value: "ALL", label: "All", icon: LayoutGrid },
  { value: "lost", label: "Lost", icon: PackageSearch },
  { value: "found", label: "Found", icon: PackageCheck },
] as const

export default function Search() {
  const [searchQuery, setSearchQuery] = useState("")
  const query = useDebounce(searchQuery, 250)
  const [categoryFilter, setCategoryFilter] = useState("ALL")
  const [typeFilter, setTypeFilter] = useState<string>("ALL")
  const [sortBy, setSortBy] = useState("date")
  const [showResolved, setShowResolved] = useState(true)
  const [isLoading, setIsLoading] = useState(true)
  const [items, setItems] = useState<Item[]>([])

  // Read ?q= ?category= ?type= from links on the home page
  useEffect(() => {
    const p = new URLSearchParams(window.location.search)
    if (p.get("q")) setSearchQuery(p.get("q")!)
    if (p.get("category") && CATEGORIES.some((c) => c.value === p.get("category"))) setCategoryFilter(p.get("category")!)
    if (p.get("type") === "lost" || p.get("type") === "found") setTypeFilter(p.get("type")!)
  }, [])

  useEffect(() => {
    ;(async () => {
      setIsLoading(true)
      try {
        const [lostRes, foundRes] = await Promise.all([fetch("/api/lost-items?limit=1000"), fetch("/api/found-items?limit=1000")])
        const lost = lostRes.ok ? (await lostRes.json()).items || [] : []
        const found = foundRes.ok ? (await foundRes.json()).items || [] : []
        setItems([...lost.map((i: any) => toItem(i, "lost")), ...found.map((i: any) => toItem(i, "found"))])
      } catch (error) {
        console.error("Error fetching items:", error)
      } finally {
        setIsLoading(false)
      }
    })()
  }, [])

  const counts = useMemo(() => ({
    ALL: items.length,
    lost: items.filter((i) => i.type === "lost").length,
    found: items.filter((i) => i.type === "found").length,
  }), [items])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items
      .filter((item) => {
        const matchesQuery = !q || [item.title, item.description, item.location, item.category].some((f) => f?.toLowerCase().includes(q))
        const matchesCategory = categoryFilter === "ALL" || item.category === categoryFilter
        const matchesType = typeFilter === "ALL" || item.type === typeFilter
        const matchesStatus = showResolved || item.status !== "RESOLVED"
        return matchesQuery && matchesCategory && matchesType && matchesStatus
      })
      .sort((a, b) =>
        sortBy === "title" ? a.title.localeCompare(b.title)
        : sortBy === "oldest" ? new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
  }, [query, categoryFilter, typeFilter, sortBy, showResolved, items])

  const hasFilters = !!searchQuery || categoryFilter !== "ALL" || typeFilter !== "ALL" || !showResolved
  const clearAll = () => { setSearchQuery(""); setCategoryFilter("ALL"); setTypeFilter("ALL"); setShowResolved(true) }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="page">
        <PageHeader title="Lost & Found" sub="Search every item reported on campus. Spotted yours? Message the person who posted it.">
          <Button asChild variant="outline"><Link href="/report/found"><PackageCheck /> I found something</Link></Button>
          <Button asChild><Link href="/report/lost"><PackageSearch /> I lost something</Link></Button>
        </PageHeader>

        {/* Filters */}
        <div className="sticky top-16 z-30 -mx-4 sm:mx-0 px-4 sm:px-0 py-3 bg-background/90 backdrop-blur-xl">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 size-[18px] text-muted-foreground pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by item, place or description"
                aria-label="Search items"
                className="w-full h-11 pl-10 pr-10 rounded-xl border border-input bg-card text-[15px] text-foreground placeholder:text-muted-foreground outline-none focus:ring-[3px] focus:ring-ring/30 focus:border-ring"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} aria-label="Clear search" className="absolute right-2.5 top-1/2 -translate-y-1/2 grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-muted">
                  <X className="size-4" />
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <div role="tablist" aria-label="Item type" className="inline-flex h-11 p-1 rounded-xl border border-border bg-card">
                {TYPES.map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    role="tab"
                    aria-selected={typeFilter === value}
                    onClick={() => setTypeFilter(value)}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-3 rounded-lg text-sm font-medium transition-colors",
                      typeFilter === value ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Icon className="size-4 hidden sm:block" />
                    {label}
                    {!isLoading && <span className={cn("text-xs tabular-nums", typeFilter === value ? "opacity-80" : "opacity-60")}>{counts[value]}</span>}
                  </button>
                ))}
              </div>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="!h-11 w-[132px] rounded-xl bg-card" aria-label="Sort by">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date">Newest first</SelectItem>
                  <SelectItem value="oldest">Oldest first</SelectItem>
                  <SelectItem value="title">A to Z</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
            <button className="chip" data-active={categoryFilter === "ALL"} onClick={() => setCategoryFilter("ALL")}>All categories</button>
            {CATEGORIES.map(({ value, label, icon: Icon }) => (
              <button key={value} className="chip" data-active={categoryFilter === value} onClick={() => setCategoryFilter(categoryFilter === value ? "ALL" : value)}>
                <Icon className="size-3.5" /> {label}
              </button>
            ))}
          </div>
        </div>

        {/* Result bar */}
        <div className="mt-3 mb-4 flex flex-wrap items-center justify-between gap-3 text-sm">
          <p className="text-muted-foreground" aria-live="polite">
            {isLoading ? "Loading items…" : <><span className="font-semibold text-foreground">{filtered.length}</span> {filtered.length === 1 ? "item" : "items"}</>}
          </p>
          <div className="flex items-center gap-4">
            <label className="inline-flex items-center gap-2 text-muted-foreground cursor-pointer select-none">
              <input type="checkbox" checked={showResolved} onChange={(e) => setShowResolved(e.target.checked)} className="size-4 accent-[var(--primary)]" />
              Show returned items
            </label>
            {hasFilters && <button onClick={clearAll} className="font-medium text-primary hover:underline">Clear filters</button>}
          </div>
        </div>

        {isLoading ? (
          <CardGridSkeleton count={6} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title={items.length ? "No items match your search" : "Nothing has been reported yet"}
            text={items.length ? "Try a different word, another category, or clear the filters. If it's not here yet, post it so others can help." : "Be the first to post a lost or found item."}
          >
            {hasFilters && <Button variant="outline" onClick={clearAll}>Clear filters</Button>}
            <Button asChild><Link href="/report/lost">Report a lost item</Link></Button>
          </EmptyState>
        ) : (
          <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => <ItemCard key={`${item.type}-${item.id}`} item={item} />)}
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
