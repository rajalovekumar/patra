"use client";

import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { motion } from "framer-motion";
import { Loader2, Mail, Search, UserPlus } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

export default function ContactsPage() {
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["contacts", submittedSearch],
    queryFn: () => api.getContacts({ search: submittedSearch || undefined }),
  });

  const contacts = data?.data ?? [];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border p-4">
        <div>
          <h1 className="text-lg font-semibold">Contacts</h1>
          <p className="text-xs text-muted-foreground">
            {data?.meta?.total ?? contacts.length} contact{(data?.meta?.total ?? contacts.length) !== 1 ? "s" : ""}
          </p>
        </div>
        <Button size="sm">
          <UserPlus className="h-4 w-4" />
          Add contact
        </Button>
      </div>

      <div className="border-b border-border p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSubmittedSearch(search);
          }}
          className="relative max-w-md"
        >
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search contacts..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </form>
      </div>

      <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : contacts.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <UserPlus className="h-10 w-10 text-muted-foreground opacity-50" />
            <p className="font-medium">No contacts found</p>
            <p className="text-sm text-muted-foreground">
              Contacts from your emails will appear here
            </p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {contacts.map((contact) => {
              const name = [contact.firstName, contact.lastName].filter(Boolean).join(" ") || contact.email;
              return (
                <Card key={contact.id} className="transition-shadow hover:shadow-glass">
                  <CardContent className="flex items-start gap-3 p-4">
                    <Avatar fallback={name.slice(0, 2)} alt={name} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{name}</p>
                      <p className="truncate text-xs text-muted-foreground">{contact.email}</p>
                      {contact.company && (
                        <p className="mt-1 text-xs text-muted-foreground">{contact.company}</p>
                      )}
                      <div className="mt-2 flex flex-wrap gap-1">
                        {contact.tags?.map((tag) => (
                          <Badge key={tag} variant="outline" className="text-[10px]">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                        {contact.emailCount !== undefined && (
                          <span className="flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {contact.emailCount}
                          </span>
                        )}
                        {contact.lastEmailedAt && (
                          <span>
                            {formatDistanceToNow(new Date(contact.lastEmailedAt), { addSuffix: true })}
                          </span>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
}
