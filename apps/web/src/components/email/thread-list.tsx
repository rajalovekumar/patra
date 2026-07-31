"use client";

import { formatDistanceToNow } from "date-fns";
import { motion } from "framer-motion";
import { Loader2, Mail, Paperclip, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { EmailThread } from "@/lib/api";
import { cn } from "@/lib/utils";

interface ThreadListProps {
  threads: EmailThread[];
  selectedId?: string | null;
  onSelect: (thread: EmailThread) => void;
  isLoading?: boolean;
  selectedIndex?: number;
}

export function ThreadList({
  threads,
  selectedId,
  onSelect,
  isLoading,
  selectedIndex,
}: ThreadListProps) {
  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!threads.length) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <Mail className="h-6 w-6 text-muted-foreground" />
        </div>
        <p className="font-medium">No emails yet</p>
        <p className="text-sm text-muted-foreground">Your inbox is empty. New messages will appear here.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin">
      <ul className="divide-y divide-border">
        {threads.map((thread, index) => {
          const isSelected = thread.id === selectedId || index === selectedIndex;
          const isUnread = thread.unreadCount > 0;
          const participant = thread.participants[0] ?? "Unknown";

          return (
            <li key={thread.id}>
              <motion.button
                type="button"
                layout
                initial={false}
                whileHover={{ backgroundColor: "var(--secondary)" }}
                onClick={() => onSelect(thread)}
                className={cn(
                  "flex w-full flex-col gap-1 px-4 py-3 text-left transition-colors",
                  isSelected && "bg-primary/5 border-l-2 border-l-primary",
                  isUnread && "font-medium",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={cn("truncate text-sm", isUnread && "text-foreground")}>
                    {participant}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {thread.lastMessageAt
                      ? formatDistanceToNow(new Date(thread.lastMessageAt), { addSuffix: true })
                      : ""}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {thread.isStarred && <Star className="h-3 w-3 shrink-0 fill-warning text-warning" />}
                  <span className="truncate text-sm">{thread.subject || "(no subject)"}</span>
                </div>
                <p className="line-clamp-1 text-xs text-muted-foreground">{thread.snippet}</p>
                <div className="flex items-center gap-2">
                  {thread.hasAttachments && (
                    <Paperclip className="h-3 w-3 text-muted-foreground" />
                  )}
                  {thread.labels?.slice(0, 2).map((label) => (
                    <Badge key={label.id} variant="outline" className="h-5 text-[10px]">
                      {label.name}
                    </Badge>
                  ))}
                  {thread.aiPriority === "URGENT" && (
                    <Badge variant="destructive" className="h-5 text-[10px]">
                      Urgent
                    </Badge>
                  )}
                </div>
              </motion.button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
