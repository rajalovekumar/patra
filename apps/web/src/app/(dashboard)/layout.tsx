"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { CommandPalette, useKeyboardShortcuts } from "@/components/layout/command-palette";
import { Header } from "@/components/layout/header";
import { MobileBottomNav, Sidebar } from "@/components/layout/sidebar";
import { useAuth } from "@/hooks/use-auth";
import { useWebSocket } from "@/hooks/use-websocket";
import { getAccessToken } from "@/lib/api";
import { cn } from "@/lib/utils";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { isAuthenticated, isHydrated, isLoading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  useWebSocket();

  useEffect(() => {
    if (!isHydrated) return;
    const hasToken = !!getAccessToken();
    if (!isAuthenticated && !hasToken) {
      router.replace("/login");
    }
  }, [isHydrated, isAuthenticated, router]);

  useKeyboardShortcuts({
    onCompose: () => router.push("/compose"),
    onCommandPalette: () => setCommandOpen(true),
  });

  const handleMenuClick = useCallback(() => setSidebarOpen(true), []);

  if (!isHydrated || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden w-64 shrink-0 border-r border-border md:block">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/50 md:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-50 w-72 border-r border-border glass-strong md:hidden"
            >
              <Sidebar onNavigate={() => setSidebarOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          onMenuClick={handleMenuClick}
          onCommandPalette={() => setCommandOpen(true)}
        />
        <main className={cn("flex-1 overflow-hidden pb-16 md:pb-0")}>{children}</main>
        <MobileBottomNav />
      </div>

      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </div>
  );
}
