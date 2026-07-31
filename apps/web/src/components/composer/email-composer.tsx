"use client";

import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Table from "@tiptap/extension-table";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import TableRow from "@tiptap/extension-table-row";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Loader2,
  Paperclip,
  Send,
  X,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { api, type Attachment } from "@/lib/api";
import { formatBytes, parseEmailList } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface EmailComposerProps {
  className?: string;
  replyToMessageId?: string;
  threadId?: string;
  defaultTo?: string;
  defaultSubject?: string;
}

function EmailComposerInner({
  className,
  replyToMessageId,
  threadId,
  defaultTo = "",
  defaultSubject = "",
}: EmailComposerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [to, setTo] = useState(defaultTo || searchParams.get("to") || "");
  const [cc, setCc] = useState("");
  const [subject, setSubject] = useState(defaultSubject || searchParams.get("subject") || "");
  const [showCc, setShowCc] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const replyTo = replyToMessageId || searchParams.get("replyTo") || undefined;
  const inReplyToThread = threadId || searchParams.get("threadId") || undefined;

  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({ openOnClick: false }),
      Image,
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: "",
    editorProps: {
      attributes: {
        class: "tiptap min-h-[240px] px-4 py-3 focus:outline-none",
      },
    },
  });

  useEffect(() => {
    if (replyTo && !subject.startsWith("Re:")) {
      setSubject((s) => (s ? s : `Re: ${searchParams.get("subject") || ""}`));
    }
  }, [replyTo, subject, searchParams]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;

    setIsUploading(true);
    try {
      for (const file of Array.from(files)) {
        const att = await api.uploadAttachment(file);
        setAttachments((prev) => [...prev, att]);
      }
    } catch {
      toast({ title: "Upload failed", variant: "error" });
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const handleSend = useCallback(async () => {
    const toAddresses = parseEmailList(to);
    if (!toAddresses.length) {
      toast({ title: "Add at least one recipient", variant: "error" });
      return;
    }
    if (!subject.trim()) {
      toast({ title: "Subject is required", variant: "error" });
      return;
    }

    const bodyHtml = editor?.getHTML() ?? "";
    if (!bodyHtml || bodyHtml === "<p></p>") {
      toast({ title: "Message body is required", variant: "error" });
      return;
    }

    setIsSending(true);
    try {
      const result = await api.sendEmail({
        to: toAddresses,
        cc: cc ? parseEmailList(cc) : undefined,
        subject: subject.trim(),
        bodyHtml,
        attachmentIds: attachments.map((a) => a.id),
        inReplyTo: replyTo,
      });

      toast({
        title: "Email sent",
        description: result.undoToken ? "You can undo within a few seconds" : undefined,
        variant: "success",
      });

      if (inReplyToThread) {
        router.push(`/thread/${inReplyToThread}`);
      } else {
        router.push("/inbox");
      }
    } catch (err) {
      toast({
        title: "Failed to send",
        description: err instanceof Error ? err.message : "Unknown error",
        variant: "error",
      });
    } finally {
      setIsSending(false);
    }
  }, [to, cc, subject, editor, attachments, replyTo, inReplyToThread, router, toast]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        handleSend();
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [handleSend]);

  const setLink = () => {
    const url = window.prompt("Enter URL");
    if (url && editor) {
      editor.chain().focus().setLink({ href: url }).run();
    }
  };

  return (
    <div className={cn("flex flex-col rounded-lg border border-border glass", className)}>
      <div className="space-y-2 border-b border-border p-4">
        <div className="flex items-center gap-2">
          <span className="w-12 text-sm text-muted-foreground">To</span>
          <Input
            placeholder="recipient@example.com"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="flex-1 border-0 bg-transparent shadow-none focus-visible:ring-0"
          />
          {!showCc && (
            <Button variant="ghost" size="sm" onClick={() => setShowCc(true)}>
              Cc
            </Button>
          )}
        </div>
        {showCc && (
          <div className="flex items-center gap-2">
            <span className="w-12 text-sm text-muted-foreground">Cc</span>
            <Input
              placeholder="cc@example.com"
              value={cc}
              onChange={(e) => setCc(e.target.value)}
              className="flex-1 border-0 bg-transparent shadow-none focus-visible:ring-0"
            />
          </div>
        )}
        <div className="flex items-center gap-2">
          <span className="w-12 text-sm text-muted-foreground">Subject</span>
          <Input
            placeholder="Email subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="flex-1 border-0 bg-transparent shadow-none focus-visible:ring-0"
          />
        </div>
      </div>

      <div className="flex items-center gap-1 border-b border-border px-2 py-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => editor?.chain().focus().toggleBold().run()}
          aria-label="Bold"
        >
          <Bold className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => editor?.chain().focus().toggleItalic().run()}
          aria-label="Italic"
        >
          <Italic className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={setLink} aria-label="Link">
          <LinkIcon className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
          aria-label="Bullet list"
        >
          <List className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          aria-label="Numbered list"
        >
          <ListOrdered className="h-4 w-4" />
        </Button>
      </div>

      <EditorContent editor={editor} className="flex-1 overflow-y-auto" />

      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 border-t border-border p-3">
          {attachments.map((att) => (
            <div
              key={att.id}
              className="flex items-center gap-2 rounded-md border border-border bg-secondary/50 px-2 py-1 text-xs"
            >
              <Paperclip className="h-3 w-3" />
              <span>{att.filename}</span>
              <span className="text-muted-foreground">({formatBytes(att.sizeBytes)})</span>
              <button type="button" onClick={() => removeAttachment(att.id)} aria-label="Remove">
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between border-t border-border p-4">
        <div className="flex items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md px-3 py-1.5 text-sm hover:bg-secondary">
            <input type="file" multiple className="hidden" onChange={handleFileUpload} disabled={isUploading} />
            {isUploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Paperclip className="h-4 w-4" />
            )}
            Attach
          </label>
          <span className="text-xs text-muted-foreground">⌘Enter to send</span>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => router.back()}>
            Discard
          </Button>
          <Button onClick={handleSend} disabled={isSending}>
            {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Send
          </Button>
        </div>
      </div>
    </div>
  );
}

export function EmailComposer(props: EmailComposerProps) {
  return (
    <Suspense fallback={<div className="flex flex-1 items-center justify-center p-8">Loading composer...</div>}>
      <EmailComposerInner {...props} />
    </Suspense>
  );
}
