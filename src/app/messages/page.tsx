"use client";

import { Navbar } from "@/components/navbar"
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { MessageSquare, Trash2 } from "lucide-react";
import { EmptyState, timeAgo } from "@/components/listing";
import { ChatModal } from "@/components/chat-modal";
import { toast } from "sonner";

interface ConversationListItem {
  id: string;
  itemType: string;
  itemId: string;
  updatedAt: string;
  unreadCount: number;
  participants: Array<{
    user: {
      id: string;
      name: string;
      email: string;
      image?: string;
    };
  }>;
  messages: Array<{
    id: string;
    content: string;
    senderId: string;
    createdAt: string;
    sender: {
      id: string;
      name: string;
      image?: string;
    };
  }>;
}

export default function MessagesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [conversations, setConversations] = useState<ConversationListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedConversation, setSelectedConversation] = useState<{
    id: string;
    receiverId: string;
    receiverName: string;
    receiverImage?: string;
    itemType: string;
    itemId: string;
    itemTitle: string;
  } | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    } else if (status === "authenticated") {
      loadConversations();
    }
  }, [status, router]);

  const loadConversations = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/conversations");
      if (response.ok) {
        const data = await response.json();
        setConversations(data);
      }
    } catch (error) {
      console.error("Error loading conversations:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteConversation = async (conversationId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent opening the chat modal
    
    if (!confirm("Are you sure you want to delete this conversation? This action cannot be undone.")) {
      return;
    }

    try {
      const response = await fetch(`/api/conversations/${conversationId}/delete`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("Conversation deleted successfully");
        loadConversations(); // Refresh the list
      } else {
        const error = await response.json();
        toast.error(error.error || "Failed to delete conversation");
      }
    } catch (error) {
      console.error("Error deleting conversation:", error);
      toast.error("Failed to delete conversation");
    }
  };

  const getOtherParticipant = (conversation: ConversationListItem) => {
    return conversation.participants.find(
      (p) => p.user.id !== session?.user?.id
    )?.user;
  };

  const getItemTitle = (conversation: ConversationListItem) => {
    const lastMessage = conversation.messages[0];
    return `${conversation.itemType.replace("_", " ")} conversation`;
  };

  const TYPE_LABEL: Record<string, string> = { LOST_ITEM: "Lost item", FOUND_ITEM: "Found item", BOOK: "Book", EVENT: "Event" }
  const open = (conversation: ConversationListItem, otherUser: { id: string; name: string; image?: string }) =>
    setSelectedConversation({
      id: conversation.id,
      receiverId: otherUser.id,
      receiverName: otherUser.name || "User",
      receiverImage: otherUser.image,
      itemType: conversation.itemType,
      itemId: conversation.itemId,
      itemTitle: getItemTitle(conversation),
    });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="page max-w-3xl pb-12">
        <header className="page-head">
          <h1 className="page-title">Messages</h1>
          <p className="page-sub">Your chats about lost items, found items, books and events.</p>
        </header>

        {status === "loading" || loading ? (
          <div className="surface divide-y divide-border overflow-hidden">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3 p-4">
                <div className="size-11 rounded-full bg-muted animate-pulse" />
                <div className="flex-1 space-y-2"><div className="h-3.5 w-32 rounded bg-muted animate-pulse" /><div className="h-3 w-56 rounded bg-muted animate-pulse" /></div>
              </div>
            ))}
          </div>
        ) : conversations.length === 0 ? (
          <EmptyState icon={MessageSquare} title="No messages yet" text="Tap Message on any post to start a chat with the person who posted it.">
            <Button asChild><Link href="/search">Browse Lost &amp; Found</Link></Button>
          </EmptyState>
        ) : (
          <ul className="surface divide-y divide-border overflow-hidden">
            {conversations.map((conversation) => {
              const otherUser = getOtherParticipant(conversation);
              const lastMessage = conversation.messages[0];
              if (!otherUser) return null;
              const unread = conversation.unreadCount > 0;
              return (
                <li key={conversation.id} className="group relative">
                  <button onClick={() => open(conversation, otherUser)} className="flex w-full items-center gap-3 p-4 pr-14 text-left hover:bg-muted/60 transition-colors">
                    <Avatar className="size-11 shrink-0">
                      {otherUser.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={otherUser.image} alt="" className="size-full object-cover" />
                      ) : (
                        <div className="grid size-full place-items-center bg-primary text-primary-foreground font-semibold">{otherUser.name?.charAt(0).toUpperCase()}</div>
                      )}
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className={`truncate ${unread ? "font-semibold" : "font-medium"} text-foreground`}>{otherUser.name}</p>
                        {lastMessage && <span className="shrink-0 text-xs text-muted-foreground">{timeAgo(lastMessage.createdAt)}</span>}
                      </div>
                      <p className="text-xs text-muted-foreground">{TYPE_LABEL[conversation.itemType] || conversation.itemType.replace(/_/g, " ").toLowerCase()}</p>
                      {lastMessage && (
                        <p className={`mt-0.5 truncate text-sm ${unread ? "text-foreground" : "text-muted-foreground"}`}>
                          {lastMessage.senderId === session?.user?.id && "You: "}{lastMessage.content}
                        </p>
                      )}
                    </div>
                    {unread && <span className="grid min-w-5 h-5 place-items-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground">{conversation.unreadCount}</span>}
                  </button>
                  <Button variant="ghost" size="icon" aria-label="Delete conversation"
                    className="absolute right-3 top-1/2 -translate-y-1/2 size-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
                    onClick={(e) => handleDeleteConversation(conversation.id, e)}>
                    <Trash2 className="size-4" />
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </main>

      {selectedConversation && (
        <ChatModal
          itemType={selectedConversation.itemType as any}
          itemId={selectedConversation.itemId}
          receiverId={selectedConversation.receiverId}
          receiverName={selectedConversation.receiverName}
          receiverImage={selectedConversation.receiverImage}
          itemTitle={selectedConversation.itemTitle}
          onClose={() => {
            setSelectedConversation(null);
            loadConversations(); // Refresh to update unread counts
          }}
        />
      )}
    </div>
  );
}
