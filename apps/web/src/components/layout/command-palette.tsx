"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Archive,
  Calendar,
  CheckSquare,
  Inbox,
  PenSquare,
  Search,
  Settings,
  Users,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface CommandItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  action: () => void;
  keywords?: string[];
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const navigate = useCallback(
    (path: string) => {
      router.push(path);
      onOpenChange(false);
      setQuery("");
    },
    [router, onOpenChange],
  );

  const commands: CommandItem[] = [
    { id: "compose", label: "Compose new email", icon: PenSquare, action: () => navigate("/compose"), keywords: ["new", "write"] },
    { id: "inbox", label: "Go to Inbox", icon: Inbox, action: () => navigate("/inbox"), keywords: ["mail"] },
    { id: "search", label: "Search emails", icon: Search, action: () => navigate("/search"), keywords: ["find"] },
    { id: "contacts", label: "Go to Contacts", icon: Users, action: () => navigate("/contacts") },
    { id: "calendar", label: "Go to Calendar", icon: Calendar, action: () => navigate("/calendar") },
    { id: "tasks", label: "Go to Tasks", icon: CheckSquare, action: () => navigate("/tasks") },
    { id: "settings", label: "Go to Settings", icon: Settings, action: () => navigate("/settings") },
    { id: "archive", label: "Archive selected thread", icon: Archive, action: () => {}, keywords: ["e"] },
  ];

  const filtered = commands.filter((cmd) => {
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      cmd.label.toLowerCase().includes(q) ||
      cmd.keywords?.some((k) => k.includes(q))
    );
  });

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setSelectedIndex(0);
    }
  }, [open]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) return;

    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter" && filtered[selectedIndex]) {
        e.preventDefault();
        filtered[selectedIndex].action();
      } else if (e.key === "Escape") {
        onOpenChange(false);
      }
    };

    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, filtered, selectedIndex, onOpenChange]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => onOpenChange(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -8 }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-lg border border-border glass-strong shadow-glass-lg"
          >
            <div className="border-b border-border p-3">
              <Input
                autoFocus
                placeholder="Type a command or search..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="border-0 bg-transparent shadow-none focus-visible:ring-0"
              />
            </div>
            <ul className="max-h-72 overflow-y-auto p-2 scrollbar-thin">
              {filtered.length > 0 ? (
                filtered.map((cmd, index) => {
                  const Icon = cmd.icon;
                  return (
                    <li key={cmd.id}>
                      <button
                        type="button"
                        className={cn(
                          "flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                          index === selectedIndex ? "bg-primary/10 text-primary" : "hover:bg-secondary",
                        )}
                        onClick={cmd.action}
                        onMouseEnter={() => setSelectedIndex(index)}
                      >
                        <Icon className="h-4 w-4" />
                        {cmd.label}
                      </button>
                    </li>
                  );
                })
              ) : (
                <li className="px-3 py-6 text-center text-sm text-muted-foreground">No commands found</li>
              )}
            </ul>
            <div className="border-t border-border px-3 py-2 text-xs text-muted-foreground">
              <kbd className="rounded border border-border px-1">↑↓</kbd> navigate{" "}
              <kbd className="rounded border border-border px-1">↵</kbd> select{" "}
              <kbd className="rounded border border-border px-1">esc</kbd> close
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function useKeyboardShortcuts(handlers: {
  onCompose?: () => void;
  onNext?: () => void;
  onPrev?: () => void;
  onArchive?: () => void;
  onReply?: () => void;
  onCommandPalette?: () => void;
}) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key === "k") return;

      if (isInput) return;

      switch (e.key.toLowerCase()) {
        case "c":
          e.preventDefault();
          handlers.onCompose?.();
          break;
        case "j":
          e.preventDefault();
          handlers.onNext?.();
          break;
        case "k":
          e.preventDefault();
          handlers.onPrev?.();
          break;
        case "e":
          e.preventDefault();
          handlers.onArchive?.();
          break;
        case "r":
          e.preventDefault();
          handlers.onReply?.();
          break;
      }
    };

    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [handlers]);
}
