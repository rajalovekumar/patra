"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback } from "react";
import { ThreadDetailPanel } from "@/components/email/thread-detail";
import { useKeyboardShortcuts } from "@/components/layout/command-palette";
import { useArchiveThread, useThread } from "@/hooks/use-threads";
import { useToast } from "@/components/ui/toast";

export default function ThreadPage() {
  const router = useRouter();
  const { toast } = useToast();
  const params = useParams();
  const threadId = params.threadId as string;

  const { data: thread, isLoading } = useThread(threadId);
  const archiveMutation = useArchiveThread();

  const handleArchive = useCallback(async () => {
    try {
      await archiveMutation.mutateAsync(threadId);
      toast({ title: "Archived", variant: "success" });
      router.push("/inbox");
    } catch {
      toast({ title: "Archive failed", variant: "error" });
    }
  }, [threadId, archiveMutation, router, toast]);

  const handleReply = useCallback(() => {
    router.push(`/compose?threadId=${threadId}`);
  }, [threadId, router]);

  useKeyboardShortcuts({
    onCompose: () => router.push("/compose"),
    onArchive: handleArchive,
    onReply: handleReply,
  });

  return (
    <div className="flex h-full flex-col">
      <ThreadDetailPanel thread={thread} isLoading={isLoading} onClose={() => router.push("/inbox")} />
    </div>
  );
}
