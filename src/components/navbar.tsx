"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { useSession, signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Search, Plus, Bell, LogOut, UserRound, Sun, Moon, BookOpen, CalendarDays,
  MessageSquare, House, ShieldCheck, LayoutDashboard, PackageSearch, PackageCheck, X, LogIn,
} from "lucide-react"
import { useTheme } from "@/components/providers"
import { useState, useEffect } from "react"
import { trackLogout } from "@/lib/session-tracking"
import { cn } from "@/lib/utils"

const NAV = [
  { href: "/search", label: "Lost & Found" },
  { href: "/books", label: "Books" },
  { href: "/events", label: "Events" },
]

export function Navbar() {
  const { data: session } = useSession()
  const { theme, toggleTheme } = useTheme()
  const pathname = usePathname() || "/"
  const [unreadCount, setUnreadCount] = useState(0)
  const [reportOpen, setReportOpen] = useState(false)

  useEffect(() => {
    if (!session) return
    const fetchUnreadCount = async () => {
      try {
        const res = await fetch("/api/notifications?unreadOnly=true&limit=1")
        if (res.ok) {
          const data = await res.json()
          setUnreadCount(data.unreadCount || 0)
        }
      } catch (error) {
        console.error("Error fetching unread count:", error)
      }
    }
    fetchUnreadCount()
    const interval = setInterval(fetchUnreadCount, 30000)
    return () => clearInterval(interval)
  }, [session])

  useEffect(() => setReportOpen(false), [pathname])

  const handleSignOut = async () => {
    await trackLogout()
    await signOut()
  }

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href))
  const role = session?.user?.role
  const initial = session?.user?.name?.charAt(0) || session?.user?.email?.charAt(0) || "U"

  return (
    <>
      <nav className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center gap-6">
            <Link href="/" className="flex items-center gap-2.5 shrink-0" prefetch>
              <span className="relative h-9 w-9 overflow-hidden rounded-xl ring-1 ring-border bg-white">
                <Image src="/logo.webp" alt="" fill className="object-contain" priority />
              </span>
              <span className="font-semibold tracking-tight text-[17px] text-foreground">
                College<span className="text-primary"> Reclaim</span>
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              {NAV.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  prefetch
                  aria-current={isActive(href) ? "page" : undefined}
                  className={cn(
                    "h-9 px-3 inline-flex items-center rounded-lg text-sm font-medium transition-colors",
                    isActive(href) ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  {label}
                </Link>
              ))}
            </div>

            <div className="ml-auto flex items-center gap-1.5">
              <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"} className="size-9">
                {theme === "light" ? <Moon className="size-[18px]" /> : <Sun className="size-[18px]" />}
              </Button>

              {session ? (
                <>
                  <Link href="/notifications" prefetch aria-label="Notifications" className="relative hidden md:inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground">
                    <Bell className="size-[18px]" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 min-w-4 h-4 px-1 rounded-full bg-lost text-[10px] font-semibold leading-4 text-white text-center">
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </span>
                    )}
                  </Link>
                  <Link href="/messages" prefetch aria-label="Messages" className="hidden md:inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground">
                    <MessageSquare className="size-[18px]" />
                  </Link>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button className="hidden md:inline-flex ml-1" size="sm">
                        <Plus /> Report
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-60 p-1.5">
                      <DropdownMenuItem asChild>
                        <Link href="/report/lost" className="cursor-pointer gap-3 py-2.5">
                          <span className="grid size-8 place-items-center rounded-lg tag-lost"><PackageSearch className="size-4" /></span>
                          <span><span className="block font-medium">I lost something</span><span className="block text-xs text-muted-foreground">Post what you&apos;re looking for</span></span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/report/found" className="cursor-pointer gap-3 py-2.5">
                          <span className="grid size-8 place-items-center rounded-lg tag-found"><PackageCheck className="size-4" /></span>
                          <span><span className="block font-medium">I found something</span><span className="block text-xs text-muted-foreground">Help it get back to its owner</span></span>
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="ml-1 rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50" aria-label="Account menu">
                        <Avatar className="size-9 ring-1 ring-border">
                          <AvatarImage src={session.user?.image || ""} alt="" />
                          <AvatarFallback className="bg-primary text-primary-foreground font-semibold">{initial.toUpperCase()}</AvatarFallback>
                        </Avatar>
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-60" align="end">
                      <DropdownMenuLabel className="font-normal">
                        <p className="text-sm font-medium truncate">{session.user?.name || "User"}</p>
                        <p className="text-xs text-muted-foreground truncate">{session.user?.email}</p>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild><Link href="/dashboard" className="cursor-pointer"><LayoutDashboard className="size-4" />My dashboard</Link></DropdownMenuItem>
                      <DropdownMenuItem asChild><Link href="/profile" className="cursor-pointer"><UserRound className="size-4" />Profile</Link></DropdownMenuItem>
                      {role === "ADMIN" && (
                        <DropdownMenuItem asChild><Link href="/admin" className="cursor-pointer"><ShieldCheck className="size-4" />Admin panel</Link></DropdownMenuItem>
                      )}
                      {role === "COORDINATOR" && (
                        <DropdownMenuItem asChild><Link href="/coordinator" className="cursor-pointer"><CalendarDays className="size-4" />Coordinator dashboard</Link></DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer text-lost focus:text-lost">
                        <LogOut className="size-4" />Log out
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                <>
                  <Link href="/auth/signin" prefetch className="h-9 px-3 inline-flex items-center rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted">
                    Sign in
                  </Link>
                  <Button asChild size="sm" className="hidden xs:inline-flex">
                    <Link href="/auth/signup" prefetch>Create account</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Phone tab bar */}
      {reportOpen && <button aria-label="Close menu" className="md:hidden fixed inset-0 z-40 bg-black/40" onClick={() => setReportOpen(false)} />}
      <div className="mobile-tabbar md:hidden fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]">
        {reportOpen && (
          <>
            <div className="absolute bottom-full inset-x-3 mb-3 surface p-2 shadow-lg">
              <Link href="/report/lost" className="flex items-center gap-3 rounded-xl p-3 hover:bg-muted">
                <span className="grid size-10 place-items-center rounded-xl tag-lost"><PackageSearch className="size-5" /></span>
                <span><span className="block font-medium">I lost something</span><span className="block text-xs text-muted-foreground">Post what you&apos;re looking for</span></span>
              </Link>
              <Link href="/report/found" className="flex items-center gap-3 rounded-xl p-3 hover:bg-muted">
                <span className="grid size-10 place-items-center rounded-xl tag-found"><PackageCheck className="size-5" /></span>
                <span><span className="block font-medium">I found something</span><span className="block text-xs text-muted-foreground">Help it get back to its owner</span></span>
              </Link>
            </div>
          </>
        )}
        <div className="grid grid-cols-5 h-[64px]">
          <TabLink href="/" label="Home" icon={House} active={isActive("/")} />
          <TabLink href="/search" label="Search" icon={Search} active={isActive("/search")} />
          <div className="grid place-items-center">
            <button
              onClick={() => setReportOpen((v) => !v)}
              aria-label="Report an item"
              aria-expanded={reportOpen}
              className="grid size-12 -mt-1 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/30 active:scale-95 transition-transform"
            >
              {reportOpen ? <X className="size-5" /> : <Plus className="size-6" />}
            </button>
          </div>
          {session ? (
            <>
              <TabLink href="/messages" label="Messages" icon={MessageSquare} active={isActive("/messages")} />
              <TabLink href="/profile" label="Profile" icon={UserRound} active={isActive("/profile") || isActive("/dashboard")} dot={unreadCount > 0} />
            </>
          ) : (
            <>
              <TabLink href="/books" label="Books" icon={BookOpen} active={isActive("/books")} />
              <TabLink href="/auth/signin" label="Sign in" icon={LogIn} active={isActive("/auth")} />
            </>
          )}
        </div>
      </div>
    </>
  )
}

function TabLink({ href, label, icon: Icon, active, dot }: { href: string; label: string; icon: React.ElementType; active: boolean; dot?: boolean }) {
  return (
    <Link
      href={href}
      prefetch
      aria-current={active ? "page" : undefined}
      className={cn("relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium", active ? "text-primary" : "text-muted-foreground")}
    >
      <Icon className="size-[22px]" strokeWidth={active ? 2.2 : 1.8} />
      {label}
      {dot && <span className="absolute top-2.5 right-[calc(50%-16px)] size-2 rounded-full bg-lost" />}
    </Link>
  )
}
