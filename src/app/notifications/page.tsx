"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Navbar } from "@/components/navbar"
import { EmptyState, timeAgo } from "@/components/listing"
import { Skeleton } from "@/components/ui/skeleton"
import { Bell } from "lucide-react"

interface Notification {
  id: string
  title: string
  message: string
  createdAt: string
  read: boolean
}

export default function NotificationsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === "authenticated") {
      fetchNotifications()
      // Mark all as read when page loads
      markAllAsRead()
    }
  }, [status])

  const fetchNotifications = async () => {
    try {
      const res = await fetch("/api/notifications")
      if (res.ok) {
        const data = await res.json()
        // Handle both array and object response formats
        if (Array.isArray(data)) {
          setNotifications(data)
        } else if (data.notifications && Array.isArray(data.notifications)) {
          setNotifications(data.notifications)
        } else {
          setNotifications([])
        }
      }
    } catch (error) {
      console.error("Error fetching notifications:", error)
      setNotifications([])
    } finally {
      setLoading(false)
    }
  }

  const markAllAsRead = async () => {
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAll: true })
      })
    } catch (error) {
      console.error("Error marking notifications as read:", error)
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="page max-w-2xl py-10">
          <Skeleton className="h-10 w-48 mb-6" />
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 mb-4" />
          ))}
        </div>
      </div>
    )
  }

  if (status === "unauthenticated") {
    router.push("/auth/signin")
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="page max-w-2xl pb-12">
        <header className="page-head">
          <h1 className="page-title">Notifications</h1>
          <p className="page-sub">Updates about your posts, messages and campus news.</p>
        </header>

        {notifications.length === 0 ? (
          <EmptyState icon={Bell} title="You're all caught up" text="We'll let you know when there's news about your items." />
        ) : (
          <ul className="surface divide-y divide-border overflow-hidden">
            {notifications.map((n) => (
              <li key={n.id} className={`flex gap-3 p-4 ${n.read ? "" : "bg-accent/40"}`}>
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground"><Bell className="size-4" /></span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-medium text-foreground">{n.title}</p>
                    <time className="shrink-0 text-xs text-muted-foreground" title={new Date(n.createdAt).toLocaleString("en-IN")}>{timeAgo(n.createdAt)}</time>
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground whitespace-pre-line">{n.message}</p>
                </div>
                {!n.read && <span className="mt-2 size-2 shrink-0 rounded-full bg-primary" aria-label="New" />}
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}
