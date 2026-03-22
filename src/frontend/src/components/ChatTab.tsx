import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageSquare, Send } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { ChatMessage } from "../backend";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const SAMPLE_MESSAGES: ChatMessage[] = [
  {
    authorUsername: "TacomaKing",
    text: "Yo who's pulling up to BK tonight? 🔥",
    author: {
      isAnonymous: () => false,
      compareTo: () => 0,
      toString: () => "sample-1",
      toUint8Array: () => new Uint8Array(),
      toJSON: () => ({}),
    } as any,
    timestamp: BigInt(Date.now() - 300000) * BigInt(1_000_000),
  },
  {
    authorUsername: "DriftKingWA",
    text: "I'll be there with the S14. Watch your 6 😈",
    author: {
      isAnonymous: () => false,
      compareTo: () => 0,
      toString: () => "sample-2",
      toUint8Array: () => new Uint8Array(),
      toJSON: () => ({}),
    } as any,
    timestamp: BigInt(Date.now() - 240000) * BigInt(1_000_000),
  },
  {
    authorUsername: "PacAveRacer",
    text: "Anyone run Pac Ave tonight? Posted 11.4 earlier 👀",
    author: {
      isAnonymous: () => false,
      compareTo: () => 0,
      toString: () => "sample-3",
      toUint8Array: () => new Uint8Array(),
      toJSON: () => ({}),
    } as any,
    timestamp: BigInt(Date.now() - 120000) * BigInt(1_000_000),
  },
  {
    authorUsername: "NightRunner",
    text: "That 11.4 is legit? What you running under the hood?",
    author: {
      isAnonymous: () => false,
      compareTo: () => 0,
      toString: () => "sample-4",
      toUint8Array: () => new Uint8Array(),
      toJSON: () => ({}),
    } as any,
    timestamp: BigInt(Date.now() - 60000) * BigInt(1_000_000),
  },
];

function formatTime(timestamp: bigint): string {
  const ms = Number(timestamp / BigInt(1_000_000));
  const date = new Date(ms);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function getInitials(name: string): string {
  return name.slice(0, 2).toUpperCase();
}

const AVATAR_COLORS = [
  "bg-neon-green/20 text-neon-green",
  "bg-neon-orange/20 text-neon-orange",
  "bg-neon-purple/20 text-neon-purple",
  "bg-blue-500/20 text-blue-400",
];

function avatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++)
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export default function ChatTab() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const [messages, setMessages] = useState<ChatMessage[]>(SAMPLE_MESSAGES);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const myPrincipal = identity?.getPrincipal().toString();

  const loadMessages = useCallback(async () => {
    if (!actor) return;
    try {
      const msgs = await actor.getChatMessages();
      if (msgs && msgs.length > 0) {
        setMessages([...SAMPLE_MESSAGES, ...msgs]);
      }
    } catch {
      // keep sample
    }
  }, [actor]);

  useEffect(() => {
    loadMessages();
    const interval = setInterval(loadMessages, 5000);
    return () => clearInterval(interval);
  }, [loadMessages]);

  useEffect(() => {
    if (messages.length >= 0)
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!text.trim()) return;
    if (!actor) {
      toast.error("Not connected");
      return;
    }
    const msgText = text.trim();
    setSending(true);
    try {
      await actor.sendChatMessage(msgText);
      setText("");
      await loadMessages();
    } catch {
      toast.error("Failed to send message");
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border flex items-center gap-2">
        <MessageSquare className="text-neon-green" size={16} />
        <h3 className="font-display text-sm uppercase tracking-widest font-bold">
          Street Chat
        </h3>
        <span className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse-glow" />
          Live
        </span>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 px-4 py-3" data-ocid="chat.panel">
        <div className="space-y-3">
          {messages.map((msg, idx) => {
            const isMe = msg.author.toString() === myPrincipal;
            return (
              <div
                key={`${msg.timestamp}-${msg.author.toString()}`}
                className={`flex items-start gap-2.5 ${
                  isMe ? "flex-row-reverse" : ""
                }`}
                data-ocid={`chat.item.${idx + 1}`}
              >
                {/* Avatar */}
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${avatarColor(
                    msg.authorUsername,
                  )}`}
                >
                  {getInitials(msg.authorUsername)}
                </div>

                {/* Bubble */}
                <div
                  className={`max-w-[75%] ${
                    isMe ? "items-end" : "items-start"
                  } flex flex-col gap-0.5`}
                >
                  {!isMe && (
                    <span className="text-xs text-muted-foreground px-1">
                      {msg.authorUsername}
                    </span>
                  )}
                  <div
                    className={`px-3 py-2 rounded-2xl text-sm ${
                      isMe
                        ? "bg-primary text-primary-foreground rounded-tr-sm"
                        : "bg-card border border-border text-foreground rounded-tl-sm"
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-xs text-muted-foreground px-1">
                    {formatTime(msg.timestamp)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
        <div ref={bottomRef} />
      </ScrollArea>

      {/* Input */}
      <div className="px-4 py-3 border-t border-border flex gap-2">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Say something to the crew..."
          data-ocid="chat.input"
          className="flex-1 bg-input border-border text-foreground text-sm"
          disabled={sending}
        />
        <Button
          onClick={handleSend}
          disabled={sending || !text.trim()}
          data-ocid="chat.submit_button"
          className="bg-primary text-primary-foreground shrink-0"
          size="icon"
        >
          <Send size={16} />
        </Button>
      </div>
    </div>
  );
}
