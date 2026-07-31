"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { io, type Socket } from "socket.io-client";
import { getAccessToken } from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "http://localhost:4000";

export function useWebSocket() {
  const socketRef = useRef<Socket | null>(null);
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) {
      socketRef.current?.disconnect();
      socketRef.current = null;
      return;
    }

    const token = getAccessToken();
    if (!token) return;

    const socket = io(WS_URL, {
      auth: { token },
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });

    socket.on("connect", () => {
      console.debug("[ws] connected");
    });

    socket.on("thread:new", () => {
      queryClient.invalidateQueries({ queryKey: ["threads"] });
    });

    socket.on("thread:updated", (payload: { threadId?: string }) => {
      queryClient.invalidateQueries({ queryKey: ["threads"] });
      if (payload?.threadId) {
        queryClient.invalidateQueries({ queryKey: ["thread", payload.threadId] });
      }
    });

    socket.on("message:new", (payload: { threadId?: string }) => {
      queryClient.invalidateQueries({ queryKey: ["threads"] });
      if (payload?.threadId) {
        queryClient.invalidateQueries({ queryKey: ["thread", payload.threadId] });
      }
    });

    socket.on("notification:new", () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [isAuthenticated, queryClient]);

  return socketRef;
}
