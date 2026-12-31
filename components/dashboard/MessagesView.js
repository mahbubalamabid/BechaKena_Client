"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import toast from "react-hot-toast";
import { MessageSquare, Send, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

export default function MessagesView({ user }) {
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const loadConversations = useCallback(async () => {
    try {
      const list = await apiFetch("/api/messages/conversations");
      setConversations(list);
      if (list.length > 0 && !activeConv) {
        setActiveConv(list[0]);
      }
    } catch {} finally {
      setLoadingConvs(false);
    }
  }, [activeConv]);

  useEffect(() => {
    let active = true;
    apiFetch("/api/messages/conversations")
      .then((list) => {
        if (!active) return;
        setConversations(list);
        if (list.length > 0) {
          setActiveConv((prev) => prev || list[0]);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingConvs(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!activeConv?._id) return;
    let active = true;
    apiFetch(`/api/messages/conversation/${activeConv._id}`)
      .then((list) => {
        if (active) setMessages(list);
      })
      .catch((err) => {
        if (active) toast.error(err.message || "Failed to load conversation.");
      })
      .finally(() => {
        if (active) setLoadingMsgs(false);
      });

    const interval = setInterval(() => {
      apiFetch(`/api/messages/conversation/${activeConv._id}`)
        .then((list) => {
          if (active) setMessages(list);
        })
        .catch(() => {});
    }, 5000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [activeConv?._id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !activeConv) return;
    setSending(true);
    try {
      const res = await apiFetch("/api/messages", {
        method: "POST",
        body: {
          listingId: activeConv.listingId,
          buyerId: activeConv.buyerId,
          buyerName: activeConv.buyerName,
          text: text.trim(),
        },
      });
      setMessages((prev) => [...prev, res.message]);
      setText("");
      loadConversations();
    } catch (err) {
      toast.error(err.message || "Failed to send message.");
    } finally {
      setSending(false);
    }
  };

  if (loadingConvs) {
    return (
      <div className="grid gap-4 md:grid-cols-3">
        <Skeleton className="h-80" />
        <Skeleton className="h-80 md:col-span-2" />
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-14 text-center">
          <MessageSquare className="h-10 w-10 text-muted-foreground" />
          <h2 className="mt-3 font-display text-lg font-bold">
            No Messages Yet
          </h2>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Open any listing and click &ldquo;Message Seller&rdquo; to start a
            direct conversation about condition, meetup, or shipping.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Card className="overflow-hidden">
        <div className="border-b border-border px-4 py-3">
          <h2 className="font-display text-sm font-bold">Conversations</h2>
        </div>
        <div className="max-h-[480px] divide-y divide-border overflow-y-auto">
          {conversations.map((conv) => {
            const isActive = activeConv?._id === conv._id;
            const counterpart =
              conv.buyerId === user.id ? conv.sellerName : conv.buyerName;
            return (
              <button
                key={conv._id}
                type="button"
                onClick={() => setActiveConv(conv)}
                className={`w-full cursor-pointer px-4 py-3 text-left transition hover:bg-muted/60 ${
                  isActive ? "bg-primary/10" : ""
                }`}
              >
                <p className="truncate text-sm font-semibold text-foreground">
                  {conv.listingTitle}
                </p>
                <p className="text-xs text-primary">{counterpart}</p>
                <p className="mt-1 truncate text-xs text-muted-foreground">
                  {conv.lastMessage}
                </p>
              </button>
            );
          })}
        </div>
      </Card>

      <Card className="flex h-[540px] flex-col overflow-hidden lg:col-span-2">
        {activeConv && (
          <>
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div>
                <h2 className="font-display text-sm font-bold">
                  {activeConv.listingTitle}
                </h2>
                <p className="text-xs text-muted-foreground">
                  Chat with{" "}
                  {activeConv.buyerId === user.id
                    ? activeConv.sellerName
                    : activeConv.buyerName}
                </p>
              </div>
              <span className="text-[11px] text-muted-foreground">
                Live sync every 5s
              </span>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {loadingMsgs && messages.length === 0 ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : (
                messages.map((m) => {
                  const isMine = m.senderId === user.id;
                  return (
                    <div
                      key={m._id}
                      className={`flex flex-col ${
                        isMine ? "items-end" : "items-start"
                      }`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${
                          isMine
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-foreground"
                        }`}
                      >
                        <p>{m.text}</p>
                      </div>
                      <span className="mt-1 text-[10px] text-muted-foreground">
                        {m.senderName} • {formatDate(m.createdAt)}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-t border-border p-3"
            >
              <Input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Write a message..."
              />
              <Button type="submit" size="icon" disabled={sending || !text.trim()}>
                {sending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </form>
          </>
        )}
      </Card>
    </div>
  );
}
