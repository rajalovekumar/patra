"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Loader2, Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ThreadList } from "@/components/email/thread-list";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

export default function SearchPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";

  const [query, setQuery] = useState(initialQuery);
  const [submittedQuery, setSubmittedQuery] = useState(initialQuery);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["search", submittedQuery],
    queryFn: () => api.search({ query: submittedQuery, limit: 50 }),
    enabled: submittedQuery.length > 0,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedQuery(query.trim());
    if (query.trim()) {
      router.replace(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex h-full flex-col"
    >
      <div className="border-b border-border p-4">
        <h1 className="mb-3 text-lg font-semibold">Search</h1>
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search emails with natural language..."
              className="pl-9"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={isFetching}>
            {isFetching ? <Loader2 className="h-4 w-4 animate-spin" /> : "Search"}
          </Button>
        </form>
        {data?.interpretedQuery && (
          <p className="mt-2 text-xs text-muted-foreground">
            AI interpreted: {JSON.stringify(data.interpretedQuery)}
          </p>
        )}
      </div>

      {!submittedQuery ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-muted-foreground">
          <Search className="h-10 w-10 opacity-50" />
          <p>Enter a query to search your emails</p>
        </div>
      ) : (
        <ThreadList
          threads={data?.data ?? []}
          isLoading={isLoading}
          onSelect={(thread) => router.push(`/thread/${thread.id}`)}
        />
      )}
    </motion.div>
  );
}
