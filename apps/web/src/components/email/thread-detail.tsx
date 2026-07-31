"use client";

import { motion } from "framer-motion";
import { Archive, Loader2, Reply, Star, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageCard } from "@/components/email/message-card";
import { useToast } from "@/components/ui/toast";
import { useArchiveThread } from "@/hooks/use-threads";
import type { ThreadDetail } from "@/lib/api";
import { api } from "@/lib/api";

interface ThreadDetailPanelProps {
  thread: ThreadDetail | undefined;
  isLoading?: boolean;
  onClose?: () => void;
}

export function ThreadDetailPanel({ thread, isLoading, onClose }: ThreadDetailPanelProps) {
  const router = useRouter();
  const { toast } = useToast();
  const archiveMutation = useArchiveThread();

  const handleArchive = async () => {
    if (!thread) return;
    try {
      await archiveMutation.mutateAsync(thread.id);
      toast({ title: "Thread archived", variant: "success" });
      onClose?.();
    } catch {
      toast({ title: "Failed to archive", variant: "error" });
    }
  };

  const handleReply = () => {
    if (!thread?.messages?.length) return;
    const lastMessage = thread.messages[thread.messages.length - 1];
    router.push(`/compose?replyTo=${lastMessage.id}&threadId=${thread.id}`);
  };

  const handleStar = async () => {
    if (!thread?.messages?.length) return;
    const lastMessage = thread.messages[thread.messages.length - 1];
    try {
      await api.toggleMessageStar(lastMessage.id);
      toast({ title: "Star updated" });
    } catch {
      toast({ title: "Failed to update star", variant: "error" });
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!thread) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center text-muted-foreground">
        <p className="text-lg font-medium text-foreground">Select a conversation</p>
        <p className="text-sm">Choose a thread from the list to read messages</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 16 }}
      transition={{ duration: 0.25 }}
      className="flex h-full flex-col"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border p-4">
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-semibold">{thread.subject || "(no subject)"}</h2>
          <div className="mt-1 flex flex-wrap gap-1">
            {thread.labels?.map((label) => (
              <Badge key={label.id} variant="outline">
                {label.name}
              </Badge>
            ))}
            {thread.aiSummary && (
              <Badge variant="secondary" className="max-w-full truncate">
                AI: {thread.aiSummary}
              </Badge>
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button variant="ghost" size="icon" onClick={handleReply} aria-label="Reply">
            <Reply className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={handleStar} aria-label="Star">
            <Star className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleArchive}
            disabled={archiveMutation.isPending}
            aria-label="Archive"
          >
            <Archive className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Delete">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4 scrollbar-thin">
        {thread.messages && thread.messages.length > 0 ? (
          thread.messages.map((message) => <MessageCard key={message.id} message={message} />)
        ) : (
          <p className="text-center text-sm text-muted-foreground">No messages in this thread</p>
        )}
      </div>
    </motion.div>
  );
}
