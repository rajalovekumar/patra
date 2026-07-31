"use client";

import { AnimatePresence } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { ThreadDetailPanel } from "@/components/email/thread-detail";
import { ThreadList } from "@/components/email/thread-list";
import { useKeyboardShortcuts } from "@/components/layout/command-palette";
import { useArchiveThread, useThread, useThreads } from "@/hooks/use-threads";
import type { EmailThread } from "@/lib/api";
import { useToast } from "@/components/ui/toast";

export default function InboxPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const folderId = searchParams.get("folderId") ?? undefined;
  const labelId = searchParams.get("labelId") ?? undefined;

  const [selectedThread, setSelectedThread] = useState<EmailThread | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const { data: threadsData, isLoading } = useThreads({
    folderId,
    labelId,
    limit: 50,
    sort: "lastMessageAt",
    order: "desc",
  });

  const threads = threadsData?.data ?? [];
  const { data: threadDetail, isLoading: threadLoading } = useThread(selectedThread?.id ?? null);
  const archiveMutation = useArchiveThread();

  const handleSelect = (thread: EmailThread) => {
    setSelectedThread(thread);
    const index = threads.findIndex((t) => t.id === thread.id);
    if (index >= 0) setSelectedIndex(index);

    if (window.innerWidth < 768) {
      router.push(`/thread/${thread.id}`);
    }
  };

  const handleNext = useCallback(() => {
    if (!threads.length) return;
    const next = Math.min(selectedIndex + 1, threads.length - 1);
    setSelectedIndex(next);
    setSelectedThread(threads[next]);
  }, [threads, selectedIndex]);

  const handlePrev = useCallback(() => {
    if (!threads.length) return;
    const prev = Math.max(selectedIndex - 1, 0);
    setSelectedIndex(prev);
    setSelectedThread(threads[prev]);
  }, [threads, selectedIndex]);

  const handleArchive = useCallback(async () => {
    if (!selectedThread) return;
    try {
      await archiveMutation.mutateAsync(selectedThread.id);
      toast({ title: "Archived", variant: "success" });
      setSelectedThread(null);
    } catch {
      toast({ title: "Archive failed", variant: "error" });
    }
  }, [selectedThread, archiveMutation, toast]);

  const handleReply = useCallback(() => {
    if (!selectedThread) return;
    router.push(`/compose?threadId=${selectedThread.id}`);
  }, [selectedThread, router]);

  useKeyboardShortcuts({
    onCompose: () => router.push("/compose"),
    onNext: handleNext,
    onPrev: handlePrev,
    onArchive: handleArchive,
    onReply: handleReply,
  });

  return (
    <div className="flex h-full">
      <div className="flex w-full flex-col border-r border-border md:w-96 lg:w-[420px]">
        <div className="border-b border-border px-4 py-3">
          <h1 className="text-lg font-semibold">Inbox</h1>
          {threadsData?.meta && (
            <p className="text-xs text-muted-foreground">
              {threadsData.meta.total} conversation{threadsData.meta.total !== 1 ? "s" : ""}
            </p>
          )}
        </div>
        <ThreadList
          threads={threads}
          selectedId={selectedThread?.id}
          selectedIndex={selectedIndex}
          onSelect={handleSelect}
          isLoading={isLoading}
        />
      </div>

      <div className="hidden flex-1 md:flex">
        <AnimatePresence mode="wait">
          <ThreadDetailPanel
            key={selectedThread?.id ?? "empty"}
            thread={threadDetail}
            isLoading={!!selectedThread && threadLoading}
            onClose={() => setSelectedThread(null)}
          />
        </AnimatePresence>
      </div>
    </div>
  );
}
