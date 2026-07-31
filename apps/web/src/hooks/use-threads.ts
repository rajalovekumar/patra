"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type EmailThread } from "@/lib/api";

export interface ThreadFilters {
  folderId?: string;
  labelId?: string;
  isUnread?: boolean;
  isStarred?: boolean;
  page?: number;
  limit?: number;
  sort?: string;
  order?: "asc" | "desc";
}

export function useThreads(filters: ThreadFilters = {}) {
  return useQuery({
    queryKey: ["threads", filters],
    queryFn: () => api.getThreads(filters),
  });
}

export function useThread(threadId: string | null) {
  return useQuery({
    queryKey: ["thread", threadId],
    queryFn: () => api.getThread(threadId!),
    enabled: !!threadId,
  });
}

export function useArchiveThread() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (threadId: string) => api.archiveThread(threadId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["threads"] });
    },
  });
}

export function useFolders() {
  return useQuery({
    queryKey: ["folders"],
    queryFn: () => api.getFolders(),
  });
}

export function useLabels() {
  return useQuery({
    queryKey: ["labels"],
    queryFn: () => api.getLabels(),
  });
}

export function useInvalidateThreads() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["threads"] });
}

export type { EmailThread };
