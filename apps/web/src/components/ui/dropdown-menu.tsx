"use client";

import { AnimatePresence, motion } from "framer-motion";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

interface DropdownContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
}

const DropdownContext = createContext<DropdownContextValue | undefined>(undefined);

export function DropdownMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <DropdownContext.Provider value={{ open, setOpen, triggerRef }}>
      <div className="relative inline-block">{children}</div>
    </DropdownContext.Provider>
  );
}

export function DropdownMenuTrigger({
  children,
  className,
  asChild,
}: {
  children: ReactNode;
  className?: string;
  asChild?: boolean;
}) {
  const context = useContext(DropdownContext);
  if (!context) throw new Error("DropdownMenuTrigger must be used within DropdownMenu");

  if (asChild && typeof children === "object" && children !== null && "props" in children) {
    const child = children as React.ReactElement<{ onClick?: () => void; className?: string }>;
    return (
      <child.type
        {...child.props}
        ref={context.triggerRef}
        className={cn(className, child.props.className)}
        onClick={() => {
          child.props.onClick?.();
          context.setOpen(!context.open);
        }}
      />
    );
  }

  return (
    <button
      ref={context.triggerRef}
      type="button"
      className={className}
      onClick={() => context.setOpen(!context.open)}
    >
      {children}
    </button>
  );
}

export function DropdownMenuContent({
  children,
  className,
  align = "end",
}: {
  children: ReactNode;
  className?: string;
  align?: "start" | "end";
}) {
  const context = useContext(DropdownContext);
  const [mounted, setMounted] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!context?.open) return;

    const handleClick = (e: MouseEvent) => {
      if (
        contentRef.current &&
        !contentRef.current.contains(e.target as Node) &&
        context.triggerRef.current &&
        !context.triggerRef.current.contains(e.target as Node)
      ) {
        context.setOpen(false);
      }
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") context.setOpen(false);
    };

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [context]);

  if (!context || !mounted) return null;

  const triggerRect = context.triggerRef.current?.getBoundingClientRect();

  return createPortal(
    <AnimatePresence>
      {context.open && (
        <motion.div
          ref={contentRef}
          initial={{ opacity: 0, scale: 0.95, y: -4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -4 }}
          transition={{ duration: 0.15 }}
          style={{
            position: "fixed",
            top: triggerRect ? triggerRect.bottom + 4 : 0,
            left: align === "end" && triggerRect ? triggerRect.right : triggerRect?.left,
            transform: align === "end" ? "translateX(-100%)" : undefined,
            zIndex: 50,
          }}
          className={cn(
            "min-w-[180px] overflow-hidden rounded-md border border-border glass-strong p-1 shadow-glass-lg",
            className,
          )}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export function DropdownMenuItem({
  children,
  className,
  onClick,
  destructive,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  destructive?: boolean;
}) {
  const context = useContext(DropdownContext);

  return (
    <button
      type="button"
      className={cn(
        "flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-secondary focus:bg-secondary",
        destructive && "text-destructive hover:text-destructive",
        className,
      )}
      onClick={() => {
        onClick?.();
        context?.setOpen(false);
      }}
    >
      {children}
    </button>
  );
}

export function DropdownMenuSeparator() {
  return <div className="my-1 h-px bg-border" />;
}

export function DropdownMenuLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("px-2 py-1.5 text-xs font-medium text-muted-foreground", className)}>{children}</div>;
}
