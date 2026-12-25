"use client"

import { useState } from "react"
import Link from "next/link"
import {
  Smartphone, BookOpen, IdCard, Backpack, Watch, Shirt, KeyRound, Volleyball, Package,
  MapPin, CalendarDays, CheckCircle2, type LucideIcon,
} from "lucide-react"
import { ClickableImage } from "@/components/ui/image-preview"
import { AuthProtectedContact } from "@/components/ui/auth-protected-contact"
import { SendMessageButton } from "@/components/send-message-button"
import { cn } from "@/lib/utils"

export const CATEGORIES: { value: string; label: string; icon: LucideIcon }[] = [
  { value: "ELECTRONICS", label: "Electronics", icon: Smartphone },
  { value: "ID_CARD", label: "ID cards", icon: IdCard },
  { value: "BAGS", label: "Bags", icon: Backpack },
  { value: "BOOK", label: "Books", icon: BookOpen },
  { value: "KEYS", label: "Keys", icon: KeyRound },
  { value: "ACCESSORIES", label: "Accessories", icon: Watch },
  { value: "CLOTHING", label: "Clothing", icon: Shirt },
  { value: "SPORTS", label: "Sports", icon: Volleyball },
  { value: "OTHER", label: "Other", icon: Package },
]

export const categoryOf = (value?: string) => CATEGORIES.find((c) => c.value === value) || CATEGORIES[CATEGORIES.length - 1]

export function timeAgo(d: Date | string) {
  const date = new Date(d)
  const s = (Date.now() - date.getTime()) / 1000
  if (s < 60) return "just now"
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`
  if (s < 86400 * 7) { const n = Math.floor(s / 86400); return `${n} day${n > 1 ? "s" : ""} ago` }
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: date.getFullYear() === new Date().getFullYear() ? undefined : "numeric" })
}

export type Item = {
  id: string
  type: "lost" | "found"
  title: string
  description: string
  category: string
  location: string
  date: string | Date
  createdAt: string | Date
  imageUrl?: string | null
  status?: string
  reporter?: string
  reporterId?: string | null
  reporterImage?: string | null
  contactEmail?: string | null
  contactPhone?: string | null
}

/** Turns an API lost/found record into the card's shape. */
export function toItem(raw: any, type: "lost" | "found"): Item {
  return {
    id: raw.id,
    type,
    title: raw.title,
    description: raw.description || "",
    category: raw.category,
    location: raw.location,
    date: type === "lost" ? raw.dateLost : raw.dateFound,
    createdAt: raw.createdAt,
    imageUrl: raw.imageUrl || null,
    status: raw.status,
    reporter: raw.user?.name || "Anonymous",
    reporterId: raw.user?.id || null,
    reporterImage: raw.user?.image || null,
    contactEmail: raw.user?.email || null,
    contactPhone: raw.contactPhone || raw.user?.phoneNumber || null,
  }
}

export function TypeTag({ type, className }: { type: "lost" | "found"; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 h-6 px-2 rounded-full text-xs font-semibold", type === "lost" ? "tag-lost" : "tag-found", className)}>
      <span className="size-1.5 rounded-full bg-current" />
      {type === "lost" ? "Lost" : "Found"}
    </span>
  )
}

function Placeholder({ category, className }: { category?: string; className?: string }) {
  const Icon = categoryOf(category).icon
  return (
    <div className={cn("grid place-items-center bg-muted text-muted-foreground/60", className)}>
      <Icon className="size-10" strokeWidth={1.4} />
    </div>
  )
}

/** Full card with contact + message actions (Search page). */
export function ItemCard({ item, compact = false }: { item: Item; compact?: boolean }) {
  const [open, setOpen] = useState(false)
  const resolved = item.status === "RESOLVED"
  const cat = categoryOf(item.category)
  const long = item.description.length > 140

  return (
    <article className={cn("surface overflow-hidden flex flex-col h-full transition-shadow hover:shadow-lg hover:shadow-black/5", resolved && "opacity-70")}>
      <div className="relative">
        {item.imageUrl ? (
          <ClickableImage src={item.imageUrl} alt={item.title} className="w-full aspect-[4/3] object-cover" containerClassName="overflow-hidden" />
        ) : (
          <Placeholder category={item.category} className="aspect-[4/3]" />
        )}
        <div className="absolute left-3 top-3 flex gap-1.5">
          <TypeTag type={item.type} className="shadow-sm backdrop-blur bg-opacity-90" />
          {resolved && (
            <span className="inline-flex items-center gap-1 h-6 px-2 rounded-full text-xs font-semibold bg-card/90 text-foreground shadow-sm">
              <CheckCircle2 className="size-3.5 text-found" /> Returned
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col flex-1 p-4">
        <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <cat.icon className="size-3.5" /> {cat.label}
          <span aria-hidden>·</span>
          <span>{timeAgo(item.createdAt)}</span>
        </div>
        <h3 className="mt-1.5 font-semibold text-[17px] leading-snug text-foreground break-words">{item.title}</h3>

        {!compact && item.description && (
          <p className={cn("mt-1.5 text-sm text-muted-foreground break-words whitespace-pre-wrap", !open && "line-clamp-3")}>
            {item.description}
          </p>
        )}
        {!compact && long && (
          <button onClick={() => setOpen((v) => !v)} className="self-start mt-1 text-xs font-medium text-primary hover:underline">
            {open ? "Show less" : "Show more"}
          </button>
        )}

        <dl className="mt-3 space-y-1.5 text-sm">
          <div className="flex items-start gap-2 text-muted-foreground">
            <MapPin className="size-4 mt-0.5 shrink-0" /><dd className="break-words text-foreground/80">{item.location}</dd>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <CalendarDays className="size-4 shrink-0" />
            <dd className="text-foreground/80">
              {item.type === "lost" ? "Lost on " : "Found on "}
              {new Date(item.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
            </dd>
          </div>
        </dl>

        {!compact && (
          <div className="mt-auto pt-4 space-y-2.5">
            <div className="flex items-center gap-2 pt-3 border-t border-border text-xs text-muted-foreground">
              {item.reporterImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.reporterImage} alt="" className="size-6 rounded-full object-cover" />
              ) : (
                <span className="grid size-6 place-items-center rounded-full bg-accent text-accent-foreground text-[11px] font-semibold">
                  {(item.reporter || "A").charAt(0).toUpperCase()}
                </span>
              )}
              Posted by <span className="font-medium text-foreground/80 truncate">{item.reporter}</span>
            </div>
            <AuthProtectedContact contactInfo={{ email: item.contactEmail, phone: item.contactPhone }} variant="card" />
            {item.reporterId && (
              <SendMessageButton
                itemType={item.type === "lost" ? "LOST_ITEM" : "FOUND_ITEM"}
                itemId={item.id}
                ownerId={item.reporterId}
                ownerName={item.reporter || "Owner"}
                ownerImage={item.reporterImage || undefined}
                itemTitle={item.title}
                variant="outline"
                size="sm"
                className="w-full"
              />
            )}
          </div>
        )}
      </div>
    </article>
  )
}

/** Small linked card for previews (home page). */
export function ItemTile({ item, href = "/search" }: { item: Item; href?: string }) {
  return (
    <Link href={href} className="group surface overflow-hidden flex flex-col transition-shadow hover:shadow-lg hover:shadow-black/5">
      <div className="relative overflow-hidden">
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.imageUrl} alt="" loading="lazy" className="w-full aspect-[4/3] object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
        ) : (
          <Placeholder category={item.category} className="aspect-[4/3]" />
        )}
        <TypeTag type={item.type} className="absolute left-3 top-3 shadow-sm" />
      </div>
      <div className="p-3.5">
        <h3 className="font-semibold leading-snug text-foreground line-clamp-1">{item.title}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="size-3.5 shrink-0" /><span className="truncate">{item.location}</span>
          <span aria-hidden>·</span><span className="shrink-0">{timeAgo(item.createdAt)}</span>
        </p>
      </div>
    </Link>
  )
}

export function CardGridSkeleton({ count = 6, tall = true, className }: { count?: number; tall?: boolean; className?: string }) {
  return (
    <div className={cn("grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3", className)} aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="surface overflow-hidden">
          <div className="aspect-[4/3] bg-muted animate-pulse" />
          <div className="p-4 space-y-2.5">
            <div className="h-3 w-24 rounded bg-muted animate-pulse" />
            <div className="h-4 w-3/4 rounded bg-muted animate-pulse" />
            {tall && <div className="h-3 w-full rounded bg-muted animate-pulse" />}
            {tall && <div className="h-3 w-2/3 rounded bg-muted animate-pulse" />}
          </div>
        </div>
      ))}
    </div>
  )
}

export function EmptyState({ icon: Icon, title, text, children }: { icon: LucideIcon; title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="surface border-dashed text-center px-6 py-14">
      <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-accent text-accent-foreground">
        <Icon className="size-7" strokeWidth={1.6} />
      </span>
      <h3 className="mt-4 text-lg font-semibold text-foreground">{title}</h3>
      {text && <p className="mt-1.5 text-sm text-muted-foreground max-w-sm mx-auto">{text}</p>}
      {children && <div className="mt-5 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  )
}

export function PageHeader({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <header className="page-head flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
      <div>
        <h1 className="page-title">{title}</h1>
        {sub && <p className="page-sub">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </header>
  )
}
