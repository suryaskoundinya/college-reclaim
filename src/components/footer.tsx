"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Coffee, Mail, Instagram } from "lucide-react";
import { CoffeeModal } from "@/components/coffee-modal";

const COLS = [
  { title: "Explore", links: [["Lost & Found", "/search"], ["Books", "/books"], ["Events", "/events"]] },
  { title: "Report", links: [["I lost something", "/report/lost"], ["I found something", "/report/found"]] },
  { title: "Help", links: [["Help & contact", "/support"], ["Privacy", "/privacy"], ["Terms", "/terms"]] },
];

export function Footer() {
  const [isCoffeeModalOpen, setIsCoffeeModalOpen] = useState(false);

  return (
    <footer className="border-t border-border bg-card mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="relative size-9 overflow-hidden rounded-xl ring-1 ring-border bg-white">
                <Image src="/logo.webp" alt="" fill className="object-contain" />
              </span>
              <span className="font-semibold tracking-tight text-foreground">College<span className="text-primary"> Reclaim</span></span>
            </Link>
            <p className="mt-3 text-sm text-muted-foreground max-w-xs">
              Lost and found, book swaps and events for your campus, in one place.
            </p>
            <div className="mt-4 flex gap-2">
              <a href="https://instagram.com/college_reclaim" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid size-9 place-items-center rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted"><Instagram className="size-4" /></a>
              <a href="mailto:collegereclaimjc@gmail.com" aria-label="Email" className="grid size-9 place-items-center rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted"><Mail className="size-4" /></a>
            </div>
          </div>
          {COLS.map((c) => (
            <div key={c.title}>
              <h4 className="text-sm font-semibold text-foreground">{c.title}</h4>
              <ul className="mt-3 space-y-2 text-sm">
                {c.links.map(([label, href]) => (
                  <li key={href}><Link href={href} className="text-muted-foreground hover:text-foreground">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 pt-6 border-t border-border flex flex-col-reverse sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} College Reclaim · Made by Surya</p>
          <button onClick={() => setIsCoffeeModalOpen(true)} className="inline-flex items-center gap-2 h-9 px-4 rounded-full border border-border hover:bg-muted text-foreground font-medium">
            <Coffee className="size-4 text-amber-500" /> Buy me a coffee
          </button>
        </div>
      </div>
      <CoffeeModal isOpen={isCoffeeModalOpen} onClose={() => setIsCoffeeModalOpen(false)} />
    </footer>
  );
}
