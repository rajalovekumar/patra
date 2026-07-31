"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Activity, Bot, Loader2, Shield, Users } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api";
import { format } from "date-fns";

export default function AdminPage() {
  const [period, setPeriod] = useState<"day" | "week" | "month" | "year">("week");

  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ["admin", "users"],
    queryFn: () => api.getAdminUsers(),
  });

  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ["admin", "analytics", period],
    queryFn: () => api.getAdminAnalytics(period),
  });

  const { data: auditLogs, isLoading: auditLoading } = useQuery({
    queryKey: ["admin", "audit-logs"],
    queryFn: () => api.getAuditLogs(),
  });

  const { data: aiUsage, isLoading: aiLoading } = useQuery({
    queryKey: ["admin", "ai-usage"],
    queryFn: () => api.getAiUsage(),
  });

  const stats = [
    { label: "Total Users", value: analytics?.totalUsers ?? users?.length ?? 0, icon: Users },
    { label: "Active Users", value: analytics?.activeUsers ?? 0, icon: Activity },
    { label: "Emails Sent", value: analytics?.emailsSent ?? 0, icon: Shield },
    { label: "AI Requests", value: analytics?.aiRequests ?? aiUsage?.totalRequests ?? 0, icon: Bot },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-full overflow-y-auto p-4 md:p-6 scrollbar-thin"
    >
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Admin Dashboard</h1>
          <p className="text-sm text-muted-foreground">Organization management and analytics</p>
        </div>
        <div className="flex gap-1">
          {(["day", "week", "month", "year"] as const).map((p) => (
            <Button
              key={p}
              variant={period === p ? "default" : "outline"}
              size="sm"
              onClick={() => setPeriod(p)}
              className="capitalize"
            >
              {p}
            </Button>
          ))}
        </div>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {analyticsLoading ? "—" : stat.value.toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Users</CardTitle>
            <CardDescription>Organization members</CardDescription>
          </CardHeader>
          <CardContent>
            {usersLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : users && users.length > 0 ? (
              <ul className="space-y-2">
                {users.map((u) => {
                  const name =
                    u.displayName ?? [u.firstName, u.lastName].filter(Boolean).join(" ") ?? u.email;
                  return (
                    <li
                      key={u.id}
                      className="flex items-center justify-between rounded-md border border-border p-3"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar src={u.avatarUrl} alt={name} fallback={name.slice(0, 2)} size="sm" />
                        <div>
                          <p className="text-sm font-medium">{name}</p>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                      {u.status && (
                        <Badge variant={u.status === "ACTIVE" ? "success" : "secondary"}>
                          {u.status}
                        </Badge>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">No users found</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>AI Usage</CardTitle>
            <CardDescription>Feature usage breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            {aiLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : aiUsage ? (
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Total requests</span>
                  <span className="font-medium">{aiUsage.totalRequests.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Total tokens</span>
                  <span className="font-medium">{aiUsage.totalTokens.toLocaleString()}</span>
                </div>
                {aiUsage.byFeature && Object.keys(aiUsage.byFeature).length > 0 && (
                  <div className="mt-4 space-y-2">
                    {Object.entries(aiUsage.byFeature).map(([feature, count]) => (
                      <div key={feature} className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{feature}</span>
                        <span>{count}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">No AI usage data</p>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Audit Logs</CardTitle>
            <CardDescription>Recent administrative actions</CardDescription>
          </CardHeader>
          <CardContent>
            {auditLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : auditLogs?.data && auditLogs.data.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-muted-foreground">
                      <th className="pb-2 pr-4 font-medium">Action</th>
                      <th className="pb-2 pr-4 font-medium">User</th>
                      <th className="pb-2 font-medium">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.data.map((log) => (
                      <tr key={log.id} className="border-b border-border/50">
                        <td className="py-2 pr-4">{log.action}</td>
                        <td className="py-2 pr-4 text-muted-foreground">{log.userId}</td>
                        <td className="py-2 text-muted-foreground">
                          {format(new Date(log.createdAt), "MMM d, yyyy h:mm a")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">No audit logs</p>
            )}
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
