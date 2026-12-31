"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Sparkles, X, Send, Bot, ExternalLink, Loader2 } from "lucide-react";
import { SERVER_URL } from "@/lib/serverUrl";
import { formatCurrency } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const QUICK_PROMPTS = [
  "I need a used phone under 50,000 BDT in Dhaka",
  "Hatil or Otobi furniture Dhaka-te ki ki ache?",
  "How do NID verification & BDT payments work?",
];

export default function BechaKenaAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! How may I help you? Ask me to find new or used products (e.g., \"used iPhone under 30,000 BDT in Dhaka\") or ask about payments and selling.",
      listings: [],
    },
  ]);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading, isOpen]);

  const sendMessage = async (rawText) => {
    const text = rawText.trim();
    if (!text || isLoading) return;

    const nextMessages = [
      ...messages,
      { role: "user", content: text, listings: [] },
    ];
    setMessages(nextMessages);
    setInput("");
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch(`${SERVER_URL}/api/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (data?.recommendedListings?.length) {
          setMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              content:
                data.message ||
                "Here are matching verified listings from BechaKena.com:",
              listings: data.recommendedListings,
            },
          ]);
          return;
        }
        throw new Error(
          data.message || "Assistant could not respond right now."
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply,
          listings: Array.isArray(data.recommendedListings)
            ? data.recommendedListings
            : [],
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to reach the assistant. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(input);
  };

  return (
    <>
      {isOpen && (
        <section
          aria-label="Help chat"
          className="fixed right-4 bottom-20 z-50 flex h-[min(560px,78vh)] w-[min(390px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
        >
          <div className="flex items-center justify-between bg-primary px-4 py-3 text-primary-foreground">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15">
                <Bot className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-sm font-bold">
                  How may I help you?
                </h3>
                <p className="text-[11px] opacity-85">
                  Product &amp; Shopping Help
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              className="rounded-lg p-1.5 hover:bg-white/15"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-3.5">
            {messages.map((msg, idx) => (
              <div key={idx} className="space-y-2">
                <div
                  className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "ml-auto bg-primary text-primary-foreground"
                      : "bg-muted text-foreground"
                  }`}
                >
                  {msg.content}
                </div>

                {msg.role === "assistant" && msg.listings?.length > 0 && (
                  <div className="space-y-1.5 pl-1">
                    {msg.listings.slice(0, 4).map((item) => (
                      <Link
                        key={item.id}
                        href={item.url}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background p-2 text-xs transition-colors hover:border-primary"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-foreground">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {formatCurrency(item.price)} • {item.condition} •{" "}
                            {item.location}
                          </p>
                        </div>
                        <ExternalLink
                          className="h-3.5 w-3.5 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {messages.length === 1 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="cursor-pointer rounded-full border border-border bg-background px-2.5 py-1 text-left text-[11px] font-medium text-foreground/85 transition hover:border-primary hover:text-primary"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {isLoading && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                <span>Searching BechaKena listings...</span>
              </div>
            )}

            {error && (
              <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {error}
              </p>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-border p-3"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about products, prices, or rules..."
              aria-label="Ask a question"
              className="h-9"
            />
            <Button
              type="submit"
              size="icon"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="h-9 w-9 shrink-0"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </Button>
          </form>
        </section>
      )}

      <Button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="fixed right-4 bottom-4 z-50 h-12 rounded-full px-5 shadow-xl"
      >
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        <span>{isOpen ? "Close" : "How may I help you?"}</span>
      </Button>
    </>
  );
}
