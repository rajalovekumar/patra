"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { GripVertical, Loader2, Plus } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api, type Task } from "@/lib/api";
import { cn } from "@/lib/utils";

const COLUMNS: { id: Task["status"]; label: string; color: string }[] = [
  { id: "TODO", label: "To Do", color: "border-t-muted-foreground" },
  { id: "IN_PROGRESS", label: "In Progress", color: "border-t-primary" },
  { id: "IN_REVIEW", label: "In Review", color: "border-t-warning" },
  { id: "BLOCKED", label: "Blocked", color: "border-t-destructive" },
  { id: "DONE", label: "Done", color: "border-t-success" },
];

const priorityVariant: Record<string, "default" | "secondary" | "warning" | "destructive"> = {
  LOW: "secondary",
  MEDIUM: "default",
  HIGH: "warning",
  URGENT: "destructive",
};

export default function TasksPage() {
  const queryClient = useQueryClient();
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [addingToColumn, setAddingToColumn] = useState<Task["status"] | null>(null);

  const { data: tasks, isLoading } = useQuery({
    queryKey: ["tasks"],
    queryFn: () => api.getTasks(),
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<Task>) => api.createTask(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      setNewTaskTitle("");
      setAddingToColumn(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: Task["status"] }) =>
      api.updateTask(id, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  });

  const handleCreate = (status: Task["status"]) => {
    if (!newTaskTitle.trim()) return;
    createMutation.mutate({ title: newTaskTitle.trim(), status });
  };

  const getTasksByStatus = (status: Task["status"]) =>
    tasks?.filter((t) => t.status === status) ?? [];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex h-full flex-col">
      <div className="border-b border-border p-4">
        <h1 className="text-lg font-semibold">Tasks</h1>
        <p className="text-xs text-muted-foreground">Kanban board for email follow-ups</p>
      </div>

      {isLoading ? (
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="flex flex-1 gap-4 overflow-x-auto p-4 scrollbar-thin">
          {COLUMNS.map((column) => {
            const columnTasks = getTasksByStatus(column.id);
            return (
              <div
                key={column.id}
                className="flex w-72 shrink-0 flex-col rounded-lg border border-border glass"
              >
                <div
                  className={cn(
                    "flex items-center justify-between border-b border-border border-t-2 p-3",
                    column.color,
                  )}
                >
                  <h2 className="text-sm font-semibold">{column.label}</h2>
                  <Badge variant="secondary">{columnTasks.length}</Badge>
                </div>

                <div className="flex-1 space-y-2 overflow-y-auto p-2 scrollbar-thin">
                  {columnTasks.length === 0 ? (
                    <p className="py-4 text-center text-xs text-muted-foreground">No tasks</p>
                  ) : (
                    columnTasks.map((task) => (
                      <Card key={task.id} className="cursor-grab active:cursor-grabbing">
                        <CardContent className="p-3">
                          <div className="flex items-start gap-2">
                            <GripVertical className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium">{task.title}</p>
                              {task.description && (
                                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                                  {task.description}
                                </p>
                              )}
                              {task.priority && (
                                <Badge
                                  variant={priorityVariant[task.priority] ?? "secondary"}
                                  className="mt-2 text-[10px]"
                                >
                                  {task.priority}
                                </Badge>
                              )}
                            </div>
                          </div>
                          <div className="mt-2 flex flex-wrap gap-1">
                            {COLUMNS.filter((c) => c.id !== column.id).map((c) => (
                              <button
                                key={c.id}
                                type="button"
                                className="rounded px-1.5 py-0.5 text-[10px] text-muted-foreground hover:bg-secondary hover:text-foreground"
                                onClick={() =>
                                  updateMutation.mutate({ id: task.id, status: c.id })
                                }
                              >
                                → {c.label}
                              </button>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}

                  {addingToColumn === column.id ? (
                    <div className="space-y-2">
                      <Input
                        autoFocus
                        placeholder="Task title..."
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleCreate(column.id);
                          if (e.key === "Escape") setAddingToColumn(null);
                        }}
                      />
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          onClick={() => handleCreate(column.id)}
                          disabled={createMutation.isPending}
                        >
                          Add
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setAddingToColumn(null)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full"
                      onClick={() => setAddingToColumn(column.id)}
                    >
                      <Plus className="h-3 w-3" />
                      Add task
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
