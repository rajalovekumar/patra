"use client";

import { motion } from "framer-motion";
import {
  Archive,
  Calendar,
  CheckSquare,
  Inbox,
  PenSquare,
  Search,
  Send,
  Settings,
  Shield,
  Star,
  Tag,
  Trash2,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useFolders, useLabels } from "@/hooks/use-threads";
import { cn } from "@/lib/utils";

const folderIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  INBOX: Inbox,
  SENT: Send,
  DRAFTS: PenSquare,
  STARRED: Star,
  ARCHIVE: Archive,
  TRASH: Trash2,
  SPAM: Shield,
};

const navItems = [
  { href: "/search", label: "Search", icon: Search },
  { href: "/contacts", label: "Contacts", icon: Users },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/admin", label: "Admin", icon: Shield },
];

interface SidebarProps {
  className?: string;
  onNavigate?: () => void;
}

export function Sidebar({ className, onNavigate }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: folders, isLoading: foldersLoading } = useFolders();
  const { data: labels } = useLabels();

  const handleCompose = () => {
    router.push("/compose");
    onNavigate?.();
  };

  return (
    <aside className={cn("flex h-full flex-col gap-4 p-4", className)}>
      <div className="px-2">
        <Link href="/inbox" className="flex items-center gap-2" onClick={onNavigate}>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Inbox className="h-4 w-4" />
          </div>
          <span className="text-lg font-semibold tracking-tight">MailSphere</span>
        </Link>
      </div>

      <Button onClick={handleCompose} className="mx-2 w-auto shadow-md">
        <PenSquare className="h-4 w-4" />
        Compose
      </Button>

      <nav className="flex-1 space-y-6 overflow-y-auto scrollbar-thin">
        <div>
          <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Folders
          </p>
          <ul className="space-y-0.5">
            {foldersLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <li key={i} className="mx-2 h-9 animate-pulse rounded-md bg-muted/50" />
              ))
            ) : folders && folders.length > 0 ? (
              folders.map((folder) => {
                const Icon = folderIcons[folder.type] ?? Inbox;
                const href = folder.type === "INBOX" ? "/inbox" : `/inbox?folderId=${folder.id}`;
                const isActive = pathname === "/inbox" && (folder.type === "INBOX" || pathname.includes(folder.id));

                return (
                  <li key={folder.id}>
                    <Link
                      href={href}
                      onClick={onNavigate}
                      className={cn(
                        "flex items-center justify-between rounded-md px-3 py-2 text-sm transition-colors hover:bg-secondary",
                        isActive && "bg-primary/10 text-primary font-medium",
                      )}
                    >
                      <span className="flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        {folder.name}
                      </span>
                      {folder.unreadCount > 0 && (
                        <Badge variant="secondary" className="h-5 min-w-5 justify-center px-1.5">
                          {folder.unreadCount}
                        </Badge>
                      )}
                    </Link>
                  </li>
                );
              })
            ) : (
              <li className="px-3 py-2 text-sm text-muted-foreground">No folders yet</li>
            )}
          </ul>
        </div>

        <div>
          <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Labels
          </p>
          <ul className="space-y-0.5">
            {labels && labels.length > 0 ? (
              labels.map((label) => (
                <li key={label.id}>
                  <Link
                    href={`/inbox?labelId=${label.id}`}
                    onClick={onNavigate}
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors hover:bg-secondary"
                  >
                    <Tag className="h-4 w-4" style={{ color: label.color }} />
                    {label.name}
                  </Link>
                </li>
              ))
            ) : (
              <li className="px-3 py-2 text-sm text-muted-foreground">No labels yet</li>
            )}
          </ul>
        </div>

        <div>
          <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            More
          </p>
          <ul className="space-y-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      "flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors hover:bg-secondary",
                      isActive && "bg-primary/10 text-primary font-medium",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </aside>
  );
}

export function MobileBottomNav() {
  const pathname = usePathname();
  const router = useRouter();

  const items = [
    { href: "/inbox", label: "Inbox", icon: Inbox },
    { href: "/search", label: "Search", icon: Search },
    { href: "/compose", label: "Compose", icon: PenSquare, action: true },
    { href: "/calendar", label: "Calendar", icon: Calendar },
    { href: "/settings", label: "Settings", icon: Settings },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-border glass-strong md:hidden">
      <ul className="flex items-center justify-around px-2 py-2">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = pathname.startsWith(item.href);

          if (item.action) {
            return (
              <li key={item.href}>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => router.push(item.href)}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md"
                  aria-label={item.label}
                >
                  <Icon className="h-5 w-5" />
                </motion.button>
              </li>
            );
          }

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-0.5 px-3 py-1 text-xs",
                  isActive ? "text-primary" : "text-muted-foreground",
                )}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
