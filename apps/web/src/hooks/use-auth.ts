"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { api } from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";

export function useAuth() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isHydrated, setUser, setTokens, logout: storeLogout } = useAuthStore();

  const { data: profile, isLoading: isProfileLoading } = useQuery({
    queryKey: ["user", "me"],
    queryFn: () => api.getMe(),
    enabled: isHydrated && isAuthenticated,
    retry: false,
  });

  const loginMutation = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      api.login(email, password),
    onSuccess: async (tokens) => {
      setTokens(tokens);
      const me = await api.getMe();
      setUser(me);
      queryClient.setQueryData(["user", "me"], me);
      router.push("/inbox");
    },
  });

  const registerMutation = useMutation({
    mutationFn: (data: { email: string; password: string; firstName: string; lastName: string }) =>
      api.register(data),
    onSuccess: async (tokens) => {
      setTokens(tokens);
      const me = await api.getMe();
      setUser(me);
      queryClient.setQueryData(["user", "me"], me);
      router.push("/inbox");
    },
  });

  const passkeyLoginMutation = useMutation({
    mutationFn: async () => {
      const options = await api.passkeyLoginOptions();
      const credential = await navigator.credentials.get({
        publicKey: {
          ...options,
          challenge: Uint8Array.from(atob(options.challenge as unknown as string), (c) => c.charCodeAt(0)),
        } as PublicKeyCredentialRequestOptions,
      });
      if (!credential) throw new Error("Passkey authentication cancelled");
      return api.passkeyLoginVerify(credential);
    },
    onSuccess: async (tokens) => {
      setTokens(tokens);
      const me = await api.getMe();
      setUser(me);
      queryClient.setQueryData(["user", "me"], me);
      router.push("/inbox");
    },
  });

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // ignore logout errors
    }
    storeLogout();
    queryClient.clear();
    router.push("/login");
  }, [storeLogout, queryClient, router]);

  const startOAuth = useCallback((provider: "google" | "microsoft") => {
    window.location.href = api.oauthUrl(provider);
  }, []);

  return {
    user: profile ?? user,
    isAuthenticated,
    isHydrated,
    isLoading: !isHydrated || (isAuthenticated && isProfileLoading),
    login: loginMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    passkeyLogin: passkeyLoginMutation.mutateAsync,
    startOAuth,
    logout,
    loginError: loginMutation.error,
    registerError: registerMutation.error,
    passkeyError: passkeyLoginMutation.error,
    isLoggingIn: loginMutation.isPending || passkeyLoginMutation.isPending,
  };
}
