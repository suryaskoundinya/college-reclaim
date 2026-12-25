"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useSession, signOut } from "next-auth/react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  Mail, UserRound, Shield, Pencil, LayoutDashboard, Bell, MessageSquare, LogOut, ChevronRight, Users,
} from "lucide-react"
import { Navbar } from "@/components/navbar"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { trackLogout } from "@/lib/session-tracking"

const ROLE_LABEL: Record<string, string> = { ADMIN: "Admin", COORDINATOR: "Coordinator", USER: "Student" }

export default function ProfilePage() {
  const { data: session, status, update } = useSession()
  const router = useRouter()
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [formData, setFormData] = useState({ name: "", email: "" })

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth/signin")
  }, [status, router])

  useEffect(() => {
    if (session?.user) setFormData({ name: session.user.name || "", email: session.user.email || "" })
  }, [session?.user])

  const handleSave = async () => {
    if (!formData.name.trim()) return toast.error("Name cannot be empty")
    if (!formData.email.trim() || !formData.email.includes("@")) return toast.error("Please enter a valid email address")
    setIsSaving(true)
    try {
      const response = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to update profile")
      }
      const data = await response.json()
      await update({ ...session, user: { ...session?.user, name: data.user.name, email: data.user.email } })
      toast.success("Profile updated")
      setIsEditing(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update profile")
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setFormData({ name: session?.user?.name || "", email: session?.user?.email || "" })
    setIsEditing(false)
  }

  const handleLogout = async () => {
    await trackLogout()
    await signOut({ callbackUrl: "/" })
  }

  if (status !== "authenticated") {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="page max-w-2xl py-10 space-y-4">
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
      </div>
    )
  }

  const role = (session.user as any)?.role || "USER"
  const initial = session.user?.name?.charAt(0) || session.user?.email?.charAt(0) || "U"
  const links = [
    { href: "/dashboard", label: "My dashboard", sub: "Your posts and books", icon: LayoutDashboard },
    { href: "/notifications", label: "Notifications", sub: "Updates about your posts", icon: Bell },
    { href: "/messages", label: "Messages", sub: "Chats with other students", icon: MessageSquare },
    ...(role === "ADMIN" ? [{ href: "/admin", label: "Admin panel", sub: "Manage posts and coordinators", icon: Shield }] : []),
    ...(role === "COORDINATOR" ? [{ href: "/coordinator", label: "Coordinator dashboard", sub: "Your club's events", icon: Users }] : []),
  ]

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="page max-w-2xl py-8 sm:py-10 space-y-5">
        <section className="surface p-5 sm:p-6 flex items-center gap-4">
          <Avatar className="size-16 sm:size-20">
            <AvatarImage src={session.user?.image || ""} alt="" />
            <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-semibold">{initial.toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground truncate">{session.user?.name || "Your profile"}</h1>
            <p className="text-sm text-muted-foreground truncate">{session.user?.email}</p>
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground">
              <Shield className="size-3" /> {ROLE_LABEL[role] || role}
            </span>
          </div>
        </section>

        <section className="surface p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-foreground">Your details</h2>
            {!isEditing && (
              <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}><Pencil /> Edit</Button>
            )}
          </div>

          {isEditing ? (
            <div className="mt-5 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="name">Name</Label>
                <Input id="name" className="h-11" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" className="h-11" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                <p className="text-xs text-muted-foreground">Changing your email may need you to verify it again.</p>
              </div>
              <div className="flex gap-3 pt-1">
                <Button onClick={handleSave} disabled={isSaving} className="flex-1">{isSaving ? "Saving…" : "Save changes"}</Button>
                <Button onClick={handleCancel} disabled={isSaving} variant="outline" className="flex-1">Cancel</Button>
              </div>
            </div>
          ) : (
            <dl className="mt-4 divide-y divide-border">
              {[
                { icon: UserRound, label: "Name", value: session.user?.name || "Not set" },
                { icon: Mail, label: "Email", value: session.user?.email },
                { icon: Shield, label: "Account type", value: ROLE_LABEL[role] || role },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3 py-3">
                  <Icon className="size-4 text-muted-foreground shrink-0" />
                  <dt className="w-28 shrink-0 text-sm text-muted-foreground">{label}</dt>
                  <dd className="min-w-0 truncate text-sm font-medium text-foreground">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        <nav className="surface overflow-hidden divide-y divide-border" aria-label="Shortcuts">
          {links.map(({ href, label, sub, icon: Icon }) => (
            <Link key={href} href={href} className="flex items-center gap-3 p-4 hover:bg-muted/60 transition-colors">
              <span className="grid size-9 place-items-center rounded-lg bg-muted text-muted-foreground"><Icon className="size-[18px]" /></span>
              <span className="flex-1 min-w-0">
                <span className="block text-sm font-medium text-foreground">{label}</span>
                <span className="block text-xs text-muted-foreground">{sub}</span>
              </span>
              <ChevronRight className="size-4 text-muted-foreground" />
            </Link>
          ))}
        </nav>

        <Button variant="outline" onClick={handleLogout} className="w-full h-11 text-destructive hover:text-destructive">
          <LogOut /> Log out
        </Button>
      </main>
    </div>
  )
}
