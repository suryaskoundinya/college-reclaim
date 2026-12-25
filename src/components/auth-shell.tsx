"use client"

import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, PackageSearch, BookOpen, CalendarDays, ShieldCheck } from "lucide-react"

const POINTS = [
  { icon: PackageSearch, text: "Report and find lost items on campus" },
  { icon: BookOpen, text: "Buy, sell or rent textbooks" },
  { icon: CalendarDays, text: "Discover club events and workshops" },
  { icon: ShieldCheck, text: "Posts are checked by admins before going live" },
]

export function AuthShell({ title, sub, children, footer }: { title: string; sub?: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      {/* Brand panel */}
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[oklch(0.44_0.21_277)] p-12 text-white">
        <div aria-hidden className="absolute inset-0 opacity-20 [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:22px_22px]" />
        <div aria-hidden className="absolute -bottom-32 -right-32 size-96 rounded-full bg-white/10 blur-3xl" />
        <Link href="/" className="relative inline-flex items-center gap-2.5">
          <span className="relative size-10 overflow-hidden rounded-xl bg-white"><Image src="/logo.webp" alt="" fill className="object-contain" /></span>
          <span className="text-lg font-semibold tracking-tight">College Reclaim</span>
        </Link>
        <div className="relative">
          <h2 className="text-4xl font-semibold leading-tight tracking-tight text-balance">Everything your campus loses, finds and shares.</h2>
          <ul className="mt-8 space-y-4">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-[15px] text-white/90">
                <span className="grid size-9 place-items-center rounded-xl bg-white/15"><Icon className="size-[18px]" /></span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-white/70">&copy; {new Date().getFullYear()} College Reclaim</p>
      </aside>

      {/* Form */}
      <main className="flex flex-col px-5 sm:px-8 py-6 sm:py-10">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground self-start">
          <ArrowLeft className="size-4" /> Back to home
        </Link>
        <div className="flex-1 flex items-center justify-center py-8">
          <div className="w-full max-w-[400px]">
            <Link href="/" className="lg:hidden inline-flex items-center gap-2.5 mb-8">
              <span className="relative size-10 overflow-hidden rounded-xl ring-1 ring-border bg-white"><Image src="/logo.webp" alt="" fill className="object-contain" /></span>
              <span className="text-lg font-semibold tracking-tight text-foreground">College<span className="text-primary"> Reclaim</span></span>
            </Link>
            <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-foreground">{title}</h1>
            {sub && <p className="mt-1.5 text-muted-foreground">{sub}</p>}
            <div className="mt-7">{children}</div>
            {footer && <div className="mt-8 text-sm text-muted-foreground">{footer}</div>}
          </div>
        </div>
      </main>
    </div>
  )
}

export function GoogleIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  )
}

export function OrDivider({ text = "or" }: { text?: string }) {
  return (
    <div className="relative my-6 text-center">
      <span className="absolute inset-x-0 top-1/2 border-t border-border" />
      <span className="relative bg-background px-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">{text}</span>
    </div>
  )
}
