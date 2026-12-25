"use client"

import { useState, useEffect, useMemo } from "react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import { BookOpen, Search, Plus, X, BookX } from "lucide-react"
import { Button } from "@/components/ui/button"
import { AuthProtectedContact } from "@/components/ui/auth-protected-contact"
import { SendMessageButton } from "@/components/send-message-button"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { ClickableImage } from "@/components/ui/image-preview"
import { CardGridSkeleton, EmptyState, PageHeader, timeAgo } from "@/components/listing"
import { cn } from "@/lib/utils"

interface Book {
  id: string
  title: string
  author: string
  description: string
  condition: string
  priceOrRent: number
  type: string
  contactPhone?: string
  imageUrl?: string
  isAvailable: boolean
  available?: boolean
  createdAt: string
  owner: { id: string; name: string; email: string; phoneNumber?: string; image?: string }
  _count: { requests: number }
}

const CONDITION: Record<string, string> = { NEW: "New", LIKE_NEW: "Like new", GOOD: "Good", FAIR: "Fair", POOR: "Worn" }

export default function BooksPage() {
  const { data: session } = useSession()
  const [loading, setLoading] = useState(true)
  const [books, setBooks] = useState<Book[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [typeFilter, setTypeFilter] = useState("")

  useEffect(() => {
    ;(async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/books?limit=1000`)
        if (!response.ok) throw new Error("Failed to fetch books")
        const data = await response.json()
        setBooks(data.books || [])
      } catch (error) {
        console.error("Error fetching books:", error)
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return books.filter((b) =>
      (!q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)) &&
      (!typeFilter || b.type === typeFilter)
    )
  }, [books, searchQuery, typeFilter])

  const listButton = session ? (
    <Button asChild><Link href="/books/new"><Plus /> List a book</Link></Button>
  ) : (
    <Button asChild variant="outline"><Link href="/auth/signin">Sign in to list a book</Link></Button>
  )

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="page">
        <PageHeader title="Book exchange" sub="Buy, sell or rent textbooks from other students on campus.">
          {listButton}
        </PageHeader>

        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-[18px] text-muted-foreground pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title or author"
              aria-label="Search books"
              className="w-full h-11 pl-10 pr-10 rounded-xl border border-input bg-card text-[15px] text-foreground placeholder:text-muted-foreground outline-none focus:ring-[3px] focus:ring-ring/30 focus:border-ring"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} aria-label="Clear search" className="absolute right-2.5 top-1/2 -translate-y-1/2 grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-muted"><X className="size-4" /></button>
            )}
          </div>
          <div role="tablist" aria-label="Listing type" className="inline-flex h-11 p-1 rounded-xl border border-border bg-card self-start">
            {[["", "All"], ["SELL", "For sale"], ["RENT", "For rent"]].map(([v, l]) => (
              <button key={v} role="tab" aria-selected={typeFilter === v} onClick={() => setTypeFilter(v)}
                className={cn("px-3.5 rounded-lg text-sm font-medium transition-colors", typeFilter === v ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
                {l}
              </button>
            ))}
          </div>
        </div>

        {!loading && books.length > 0 && (
          <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
            <span className="font-semibold text-foreground">{filteredBooks.length}</span> {filteredBooks.length === 1 ? "book" : "books"}
          </p>
        )}

        {loading ? (
          <CardGridSkeleton count={8} className="lg:grid-cols-4" />
        ) : filteredBooks.length === 0 ? (
          <EmptyState
            icon={books.length ? BookX : BookOpen}
            title={books.length ? "No books match your search" : "No books listed yet"}
            text={books.length ? "Try another title or author, or clear the filters." : "Got old textbooks? List them and help a junior save money."}
          >
            {(searchQuery || typeFilter) && <Button variant="outline" onClick={() => { setSearchQuery(""); setTypeFilter("") }}>Clear filters</Button>}
            {listButton}
          </EmptyState>
        ) : (
          <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {filteredBooks.map((book) => <BookCard key={book.id} book={book} />)}
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}

function BookCard({ book }: { book: Book }) {
  const [open, setOpen] = useState(false)
  const available = book.isAvailable ?? book.available ?? true
  return (
    <article className={cn("surface overflow-hidden flex flex-col h-full transition-shadow hover:shadow-lg hover:shadow-black/5", !available && "opacity-70")}>
      <div className="relative">
        {book.imageUrl ? (
          <ClickableImage src={book.imageUrl} alt={book.title} className="w-full aspect-[4/3] object-cover" containerClassName="overflow-hidden" />
        ) : (
          <div className="aspect-[4/3] grid place-items-center bg-muted text-muted-foreground/60"><BookOpen className="size-10" strokeWidth={1.4} /></div>
        )}
        <span className={cn("absolute left-3 top-3 h-6 px-2 inline-flex items-center rounded-full text-xs font-semibold shadow-sm", book.type === "RENT" ? "bg-accent text-accent-foreground" : "tag-found")}>
          {book.type === "RENT" ? "For rent" : "For sale"}
        </span>
        {!available && <span className="absolute right-3 top-3 h-6 px-2 inline-flex items-center rounded-full text-xs font-semibold bg-card text-muted-foreground shadow-sm">Not available</span>}
      </div>
      <div className="flex flex-col flex-1 p-4">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-xl font-semibold text-foreground tabular-nums">
            ₹{book.priceOrRent}<span className="text-sm font-normal text-muted-foreground">{book.type === "RENT" ? " / month" : ""}</span>
          </p>
          <span className="text-xs text-muted-foreground">{timeAgo(book.createdAt)}</span>
        </div>
        <Link href={`/books/${book.id}`} className="mt-1 font-semibold leading-snug text-foreground hover:text-primary break-words">{book.title}</Link>
        <p className="text-sm text-muted-foreground">by {book.author}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="h-6 px-2 inline-flex items-center rounded-full bg-muted text-xs font-medium text-muted-foreground">Condition: {CONDITION[book.condition] || book.condition}</span>
          {book._count?.requests > 0 && <span className="h-6 px-2 inline-flex items-center rounded-full bg-muted text-xs font-medium text-muted-foreground">{book._count.requests} interested</span>}
        </div>
        {book.description && (
          <>
            <p className={cn("mt-2.5 text-sm text-muted-foreground break-words whitespace-pre-wrap", !open && "line-clamp-2")}>{book.description}</p>
            {book.description.length > 90 && (
              <button onClick={() => setOpen((v) => !v)} className="self-start mt-1 text-xs font-medium text-primary hover:underline">{open ? "Show less" : "Show more"}</button>
            )}
          </>
        )}
        <div className="mt-auto pt-4 space-y-2.5">
          <div className="pt-3 border-t border-border">
            <AuthProtectedContact contactInfo={{ email: book.owner.email, phone: book.contactPhone || book.owner.phoneNumber }} variant="inline" />
          </div>
          <SendMessageButton itemType="BOOK" itemId={book.id} ownerId={book.owner.id} ownerName={book.owner.name} ownerImage={book.owner.image} itemTitle={book.title} variant="outline" size="sm" className="w-full" />
        </div>
      </div>
    </article>
  )
}
