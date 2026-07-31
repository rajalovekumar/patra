"use client";

import { format } from "date-fns";
import { Download, Paperclip, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { EmailMessage } from "@/lib/api";
import { formatBytes, formatEmailAddress } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface MessageCardProps {
  message: EmailMessage;
}

export function MessageCard({ message }: MessageCardProps) {
  const date = message.sentAt ?? message.receivedAt;
  const recipients = [...(message.to ?? []), ...(message.cc ?? [])];

  return (
    <article className={cn("rounded-lg border border-border glass p-4", !message.isRead && "border-l-2 border-l-primary")}>
      <header className="mb-3 flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-medium">{formatEmailAddress(message.from)}</span>
            {message.isStarred && <Star className="h-3.5 w-3.5 fill-warning text-warning" />}
            <Badge variant="outline" className="text-[10px]">
              {message.direction}
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            to {recipients.map(formatEmailAddress).join(", ") || "me"}
          </p>
        </div>
        {date && (
          <time className="shrink-0 text-xs text-muted-foreground">
            {format(new Date(date), "MMM d, yyyy h:mm a")}
          </time>
        )}
      </header>

      {message.bodyHtml ? (
        <div
          className="prose prose-sm dark:prose-invert max-w-none text-sm"
          dangerouslySetInnerHTML={{ __html: message.bodyHtml }}
        />
      ) : (
        <pre className="whitespace-pre-wrap font-sans text-sm">{message.bodyText ?? ""}</pre>
      )}

      {message.attachments && message.attachments.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {message.attachments.map((att) => (
            <a
              key={att.id}
              href={att.downloadUrl ?? `#`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-md border border-border bg-secondary/50 px-3 py-2 text-xs hover:bg-secondary"
            >
              <Paperclip className="h-3.5 w-3.5" />
              <span>{att.filename}</span>
              <span className="text-muted-foreground">({formatBytes(att.sizeBytes)})</span>
              <Download className="h-3 w-3" />
            </a>
          ))}
        </div>
      )}
    </article>
  );
}
