"use client"

import { categoryOf } from "@/components/listing"
import { Navbar } from "@/components/navbar"
import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { 
  Shield, Mail, Trash2, BookOpen, Package, 
  Calendar, UserCheck, ThumbsUp, ThumbsDown,
  Moon, Sun, Home, LogOut, RefreshCw, MessageSquare
} from "lucide-react"
import { toast } from "sonner"
import { useTheme } from "@/components/providers"

export default function AdminDashboard() {
  const router = useRouter()
  const { theme, toggleTheme } = useTheme()
  const [activeTab, setActiveTab] = useState("books")
  const [isLoading, setIsLoading] = useState(false)
  const [coordinatorRequests, setCoordinatorRequests] = useState<any[]>([])
  const [books, setBooks] = useState<any[]>([])
  const [lostItems, setLostItems] = useState<any[]>([])
  const [foundItems, setFoundItems] = useState<any[]>([])
  const [events, setEvents] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [loaded, setLoaded] = useState(false)
  
  // Notification form
  const [notificationSubject, setNotificationSubject] = useState("")
  const [notificationMessage, setNotificationMessage] = useState("")
  const [recipientEmail, setRecipientEmail] = useState("")
  const [sendToAll, setSendToAll] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const getJson = async (url: string) => {
    try {
      const res = await fetch(url)
      return res.ok ? await res.json() : null
    } catch {
      return null
    }
  }

  // Loads every list at once so the counts at the top are always right
  const fetchData = async () => {
    const [req, bk, lost, found, ev, us] = await Promise.all([
      getJson("/api/coordinator-requests"),
      getJson("/api/books?limit=1000"),
      getJson("/api/lost-items?limit=1000"),
      getJson("/api/found-items?limit=1000"),
      getJson("/api/events?limit=1000"),
      getJson("/api/admin/users"),
    ])
    const list = (d: any, ...keys: string[]) => Array.isArray(d) ? d : keys.map((k) => d?.[k]).find(Array.isArray) || []
    setCoordinatorRequests(list(req, "requests"))
    setBooks(list(bk, "books", "items"))
    setLostItems(list(lost, "items", "lostItems"))
    setFoundItems(list(found, "items", "foundItems"))
    setEvents(list(ev, "events"))
    setUsers(list(us, "users"))
    setLoaded(true)
  }

  const handleDelete = async (type: string, id: string) => {
    if (!confirm("Are you sure you want to delete this item?")) return
    
    setIsLoading(true)
    try {
      const endpoint = type === "book" ? `/api/admin/books/${id}` 
        : type === "lost" ? `/api/admin/lost-items/${id}`
        : type === "found" ? `/api/admin/found-items/${id}`
        : `/api/admin/events/${id}`
      
      const res = await fetch(endpoint, { method: "DELETE" })
      
      if (res.ok) {
        toast.success("Item deleted successfully")
        fetchData()
      } else {
        toast.error("Failed to delete item")
      }
    } catch (error) {
      toast.error("Error deleting item")
    } finally {
      setIsLoading(false)
    }
  }

  const handleCoordinatorAction = async (requestId: string, action: "approve" | "reject") => {
    setIsLoading(true)
    try {
      const res = await fetch(`/api/coordinator-requests/${requestId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action })
      })

      const data = await res.json()

      if (res.ok) {
        if (action === "approve" && data.emailSent === false) {
          // Email failed, show warning with OTP
          toast.warning(
            `Request approved but email failed! Manually send this setup code to ${data.email}: ${data.otp}`,
            { duration: 10000 }
          )
        } else {
          toast.success(data.message || `Request ${action}d successfully`)
        }
        fetchData()
      } else {
        console.error(`Failed to ${action} request:`, data)
        toast.error(data.error || `Failed to ${action} request`)
      }
    } catch (error) {
      console.error("Error processing request:", error)
      toast.error("Error processing request")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSendNotification = async () => {
    if (!notificationSubject || !notificationMessage) {
      toast.error("Please enter subject and message")
      return
    }
    
    if (!sendToAll && !recipientEmail) {
      toast.error("Please select a recipient")
      return
    }

    setIsLoading(true)
    try {
      const res = await fetch("/api/admin/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          subject: notificationSubject, 
          message: notificationMessage,
          recipientEmail: sendToAll ? null : recipientEmail
        })
      })
      
      const data = await res.json()
      
      if (res.ok) {
        toast.success(data.message || "Notification sent successfully!")
        setNotificationSubject("")
        setNotificationMessage("")
        setRecipientEmail("")
      } else {
        toast.error(data.error || "Failed to send notification")
      }
    } catch (error) {
      console.error("Error sending notification:", error)
      toast.error("Failed to send notification")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Main Content - Add top padding for mobile to account for fixed header */}
      <main className="page py-8">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <p className="inline-flex items-center gap-1.5 text-sm font-medium text-primary"><Shield className="size-4" /> Admin</p>
            <h1 className="page-title mt-1">Admin dashboard</h1>
            <p className="page-sub">Manage posts, events, chats and coordinator requests.</p>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { k: "lost", label: "Lost items", n: Array.isArray(lostItems) ? lostItems.length : 0, icon: Package },
            { k: "found", label: "Found items", n: Array.isArray(foundItems) ? foundItems.length : 0, icon: Package },
            { k: "books", label: "Books", n: Array.isArray(books) ? books.length : 0, icon: BookOpen },
            { k: "events", label: "Events", n: Array.isArray(events) ? events.length : 0, icon: Calendar },
            { k: "coordinators", label: "Pending requests", n: coordinatorRequests.filter(r => r.status === "PENDING").length, icon: UserCheck, alert: true },
            { k: "notifications", label: "Users", n: Array.isArray(users) ? users.length : 0, icon: Mail },
          ].map(({ k, label, n, icon: Icon, alert }) => (
            <button key={label} onClick={() => setActiveTab(k)}
              className={`surface p-4 text-left transition-colors hover:bg-muted/60 ${activeTab === k ? "ring-2 ring-primary" : ""}`}>
              <Icon className={`size-4 ${alert && n > 0 ? "text-lost" : "text-muted-foreground"}`} />
              <p className={`mt-2 text-2xl font-semibold tabular-nums ${alert && n > 0 ? "text-lost" : "text-foreground"}`}>{loaded ? n : "–"}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </button>
          ))}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4 sm:space-y-6">
          <TabsList className="flex w-full justify-start overflow-x-auto bg-card border border-border p-1 gap-1 h-auto [scrollbar-width:none]">
            <TabsTrigger 
              value="books" 
              className="shrink-0 px-3 py-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-muted-foreground font-medium"
            >
              <BookOpen className="h-4 w-4 mr-2" />
              Books
            </TabsTrigger>
            <TabsTrigger 
              value="lost"
              className="shrink-0 px-3 py-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-muted-foreground font-medium"
            >
              <Package className="h-4 w-4 mr-2" />
              Lost Items
            </TabsTrigger>
            <TabsTrigger 
              value="found"
              className="shrink-0 px-3 py-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-muted-foreground font-medium"
            >
              <Package className="h-4 w-4 mr-2" />
              Found Items
            </TabsTrigger>
            <TabsTrigger 
              value="events"
              className="shrink-0 px-3 py-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-muted-foreground font-medium"
            >
              <Calendar className="h-4 w-4 mr-2" />
              Events
            </TabsTrigger>
            <TabsTrigger 
              value="conversations"
              className="shrink-0 px-3 py-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-muted-foreground font-medium"
            >
              <MessageSquare className="h-4 w-4 mr-2" />
              Chats
            </TabsTrigger>
            <TabsTrigger 
              value="coordinators"
              className="shrink-0 px-3 py-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-muted-foreground font-medium relative"
            >
              <UserCheck className="h-4 w-4 mr-2" />
              Coordinators
              {coordinatorRequests.filter(r => r.status === "PENDING").length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-lost text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {coordinatorRequests.filter(r => r.status === "PENDING").length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger 
              value="notifications"
              className="shrink-0 px-3 py-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-muted-foreground font-medium"
            >
              <Mail className="h-4 w-4 mr-2" />
              Notify
            </TabsTrigger>
          </TabsList>

          {/* Books Tab */}
          <TabsContent value="books">
            <Card className="bg-card border border-border">
              <CardHeader>
                <CardTitle className="text-foreground">Manage Books</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {!Array.isArray(books) || books.length === 0 ? (
                    <p className="text-center py-8 text-foreground/80">No books listed</p>
                  ) : (
                    books.map((book: any) => (
                      <motion.div
                        key={book.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex items-start gap-4 p-4 bg-muted/40 border border-border rounded-xl"
                      >
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-foreground truncate">{book.title}</h3>
                          <p className="text-sm text-foreground/80">{book.author}</p>
                          <p className="text-sm text-muted-foreground">
                            {book.type === "RENT" ? "For rent" : "For sale"} · ₹{book.priceOrRent ?? book.price} · {String(book.condition || "").replace("_", " ").toLowerCase()}
                          </p>
                        </div>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete("book", book.id)}
                          disabled={isLoading}
                          className="shrink-0 bg-transparent border border-destructive/40 text-destructive hover:bg-destructive hover:text-white"
                        >
                          <Trash2 className="h-4 w-4" /><span className="hidden sm:inline">Delete</span>
                        </Button>
                      </motion.div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Lost Items Tab */}
          <TabsContent value="lost">
            <Card className="bg-card border border-border">
              <CardHeader>
                <CardTitle className="text-foreground">Manage Lost Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {!Array.isArray(lostItems) || lostItems.length === 0 ? (
                    <p className="text-center py-8 text-foreground/80">No lost items</p>
                  ) : (
                    lostItems.map((item: any) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex items-start gap-4 p-4 bg-muted/40 border border-border rounded-xl"
                      >
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-foreground truncate">{item.title}</h3>
                          <p className="text-sm text-foreground/80 line-clamp-2">{item.description}</p>
                          <p className="text-sm text-muted-foreground">
                            {categoryOf(item.category).label} · {item.location} · {new Date(item.dateLost).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          </p>
                        </div>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete("lost", item.id)}
                          disabled={isLoading}
                          className="shrink-0 bg-transparent border border-destructive/40 text-destructive hover:bg-destructive hover:text-white"
                        >
                          <Trash2 className="h-4 w-4" /><span className="hidden sm:inline">Delete</span>
                        </Button>
                      </motion.div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Found Items Tab */}
          <TabsContent value="found">
            <Card className="bg-card border border-border">
              <CardHeader>
                <CardTitle className="text-foreground">Manage Found Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {!Array.isArray(foundItems) || foundItems.length === 0 ? (
                    <p className="text-center py-8 text-foreground/80">No found items</p>
                  ) : (
                    foundItems.map((item: any) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex items-start gap-4 p-4 bg-muted/40 border border-border rounded-xl"
                      >
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-foreground truncate">{item.title}</h3>
                          <p className="text-sm text-foreground/80 line-clamp-2">{item.description}</p>
                          <p className="text-sm text-muted-foreground">
                            {categoryOf(item.category).label} · {item.location} · {new Date(item.dateFound).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          </p>
                        </div>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete("found", item.id)}
                          disabled={isLoading}
                          className="shrink-0 bg-transparent border border-destructive/40 text-destructive hover:bg-destructive hover:text-white"
                        >
                          <Trash2 className="h-4 w-4" /><span className="hidden sm:inline">Delete</span>
                        </Button>
                      </motion.div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Events Tab */}
          <TabsContent value="events">
            <Card className="bg-card border border-border">
              <CardHeader>
                <CardTitle className="text-foreground">Manage Events</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {!Array.isArray(events) || events.length === 0 ? (
                    <p className="text-center py-8 text-foreground/80">No events</p>
                  ) : (
                    events.map((event: any) => (
                      <motion.div
                        key={event.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex items-start gap-4 p-4 bg-muted/40 border border-border rounded-xl"
                      >
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-foreground truncate">{event.title}</h3>
                          <p className="text-sm text-foreground/80 line-clamp-2">{event.description}</p>
                          <p className="text-sm text-muted-foreground">
                            {event.clubOrDept} · {event.venue} · {new Date(event.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          </p>
                        </div>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete("event", event.id)}
                          disabled={isLoading}
                          className="shrink-0 bg-transparent border border-destructive/40 text-destructive hover:bg-destructive hover:text-white"
                        >
                          <Trash2 className="h-4 w-4" /><span className="hidden sm:inline">Delete</span>
                        </Button>
                      </motion.div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Conversations Tab */}
          <TabsContent value="conversations">
            <Card className="bg-card border border-border">
              <CardHeader>
                <CardTitle className="text-foreground">Chat Monitoring</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <MessageSquare className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                  <p className="text-foreground/80 mb-4">
                    View and monitor all user conversations
                  </p>
                  <Link href="/admin/conversations">
                    <Button className="">
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Open Chat Dashboard
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Coordinators Tab */}
          <TabsContent value="coordinators">
            <Card className="bg-card border border-border">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-foreground">Coordinator Requests</CardTitle>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={fetchData}
                  disabled={isLoading}
                  className="ml-auto"
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {!Array.isArray(coordinatorRequests) || coordinatorRequests.length === 0 ? (
                    <p className="text-center py-8 text-foreground/80">No coordinator requests</p>
                  ) : (
                    coordinatorRequests.map((request: any) => (
                      <motion.div
                        key={request.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className={`p-4 border rounded-xl bg-muted/40 ${request.status === "PENDING" ? "border-amber-500/50" : "border-border"}`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                              <h3 className="font-semibold text-lg text-foreground">{request.name}</h3>
                              <Badge className={
                                request.status === "PENDING"
                                  ? "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-0"
                                  : request.status === "APPROVED"
                                  ? "tag-found border-0"
                                  : "tag-lost border-0"
                              }>
                                {request.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-foreground/80 mb-1"><strong>Email:</strong> {request.email}</p>
                            <p className="text-sm text-foreground/80 mb-1"><strong>Department:</strong> {request.department}</p>
                            {request.phoneNumber && (
                              <p className="text-sm text-foreground/80 mb-1"><strong>Phone:</strong> {request.phoneNumber}</p>
                            )}
                            <p className="text-sm text-foreground/80 mt-2"><strong>Message:</strong> {request.message}</p>
                          </div>
                          {request.status === "PENDING" && (
                            <div className="flex sm:flex-col gap-2">
                              <Button
                                size="sm"
                                onClick={() => handleCoordinatorAction(request.id, "approve")}
                                disabled={isLoading}
                                className="bg-found text-white hover:bg-found/90"
                              >
                                <ThumbsUp className="w-4 h-4 mr-2" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleCoordinatorAction(request.id, "reject")}
                                disabled={isLoading}
                                className="shrink-0 bg-transparent border border-destructive/40 text-destructive hover:bg-destructive hover:text-white"
                              >
                                <ThumbsDown className="w-4 h-4 mr-2" />
                                Reject
                              </Button>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications">
            <Card className="bg-card border border-border">
              <CardHeader>
                <CardTitle className="text-foreground">Send Email Notification</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Send to All or Specific User Toggle */}
                  <div className="flex items-center space-x-4 p-4 bg-muted rounded-lg border-2 border-border">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        checked={sendToAll}
                        onChange={() => { setSendToAll(true); setRecipientEmail("") }}
                        className="w-4 h-4 text-purple-600"
                      />
                      <span className="text-foreground font-medium">Send to All Users</span>
                    </label>
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        checked={!sendToAll}
                        onChange={() => setSendToAll(false)}
                        className="w-4 h-4 text-purple-600"
                      />
                      <span className="text-foreground font-medium">Send to Specific User</span>
                    </label>
                  </div>

                  {/* Recipient Selection */}
                  {!sendToAll && (
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Recipient Email Address
                      </label>
                      <Input
                        type="email"
                        value={recipientEmail}
                        onChange={(e) => setRecipientEmail(e.target.value)}
                        placeholder="Enter recipient email address..."
                        className="bg-card border-2 border-border text-foreground"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Subject
                    </label>
                    <Input
                      value={notificationSubject}
                      onChange={(e) => setNotificationSubject(e.target.value)}
                      placeholder="Enter email subject..."
                      className="bg-card border-2 border-border text-foreground"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Message
                    </label>
                    <Textarea
                      value={notificationMessage}
                      onChange={(e) => setNotificationMessage(e.target.value)}
                      placeholder="Enter your message..."
                      rows={6}
                      className="bg-card border-2 border-border text-foreground"
                    />
                  </div>
                  
                  {users.length > 0 && (
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-800 rounded-md">
                      <p className="text-sm text-blue-800 dark:text-blue-200">
                        <strong>Total Users in Database:</strong> {users.length}
                        {sendToAll && <span className="ml-2">(All will receive this email)</span>}
                      </p>
                    </div>
                  )}

                  <Button
                    onClick={handleSendNotification}
                    disabled={isLoading}
                    className="w-full"
                  >
                    <Mail className="h-4 w-4 mr-2" />
                    {sendToAll ? "Send to All Users" : "Send to Selected User"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}



