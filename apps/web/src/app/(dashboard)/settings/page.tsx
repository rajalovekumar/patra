"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Loader2, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/hooks/use-auth";
import { api } from "@/lib/api";
import { useTheme } from "@/providers/theme-provider";

export default function SettingsPage() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [vacationEnabled, setVacationEnabled] = useState(false);
  const [vacationSubject, setVacationSubject] = useState("");
  const [vacationBody, setVacationBody] = useState("");

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName ?? "");
      setLastName(user.lastName ?? "");
    }
  }, [user]);

  const { data: signatures, isLoading: sigLoading } = useQuery({
    queryKey: ["signatures"],
    queryFn: () => api.getSignatures(),
  });

  const { data: vacation, isLoading: vacationLoading } = useQuery({
    queryKey: ["vacation"],
    queryFn: () => api.getVacationResponder(),
  });

  useEffect(() => {
    if (vacation) {
      setVacationEnabled(vacation.enabled);
      setVacationSubject(vacation.subject ?? "");
      setVacationBody(vacation.bodyHtml ?? "");
    }
  }, [vacation]);

  const updateProfileMutation = useMutation({
    mutationFn: () => api.updateMe({ firstName, lastName }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user", "me"] });
      toast({ title: "Profile updated", variant: "success" });
    },
    onError: () => toast({ title: "Failed to update profile", variant: "error" }),
  });

  const updateVacationMutation = useMutation({
    mutationFn: () =>
      api.updateVacationResponder({
        enabled: vacationEnabled,
        subject: vacationSubject,
        bodyHtml: vacationBody,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vacation"] });
      toast({ title: "Vacation responder updated", variant: "success" });
    },
    onError: () => toast({ title: "Failed to update vacation responder", variant: "error" }),
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-full overflow-y-auto p-4 md:p-6 scrollbar-thin"
    >
      <h1 className="mb-6 text-xl font-semibold">Settings</h1>

      <div className="mx-auto max-w-2xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Manage your account information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">First name</label>
                <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Last name</label>
                <Input value={lastName} onChange={(e) => setLastName(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Email</label>
              <Input value={user?.email ?? ""} disabled />
            </div>
            <Button onClick={() => updateProfileMutation.mutate()} disabled={updateProfileMutation.isPending}>
              {updateProfileMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save profile
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>Customize how MailSphere looks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              {(["light", "dark", "system"] as const).map((t) => (
                <Button
                  key={t}
                  variant={theme === t ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTheme(t)}
                  className="capitalize"
                >
                  {t}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Email Signatures</CardTitle>
            <CardDescription>Your email signatures</CardDescription>
          </CardHeader>
          <CardContent>
            {sigLoading ? (
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            ) : signatures && signatures.length > 0 ? (
              <ul className="space-y-2">
                {signatures.map((sig) => (
                  <li key={sig.id} className="rounded-md border border-border p-3 text-sm">
                    <p className="font-medium">{sig.name}</p>
                    <div
                      className="mt-1 text-muted-foreground"
                      dangerouslySetInnerHTML={{ __html: sig.bodyHtml }}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No signatures configured</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Vacation Responder</CardTitle>
            <CardDescription>Automatic replies when you&apos;re away</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {vacationLoading ? (
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            ) : (
              <>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={vacationEnabled}
                    onChange={(e) => setVacationEnabled(e.target.checked)}
                    className="rounded border-border"
                  />
                  Enable vacation responder
                </label>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Subject</label>
                  <Input
                    value={vacationSubject}
                    onChange={(e) => setVacationSubject(e.target.value)}
                    placeholder="Out of office"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Message</label>
                  <textarea
                    value={vacationBody}
                    onChange={(e) => setVacationBody(e.target.value)}
                    rows={4}
                    className="w-full rounded-md border border-border bg-background/50 px-3 py-2 text-sm focus-ring"
                    placeholder="I'm currently out of office..."
                  />
                </div>
                <Button
                  onClick={() => updateVacationMutation.mutate()}
                  disabled={updateVacationMutation.isPending}
                >
                  Save vacation settings
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
