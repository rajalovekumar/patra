import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function parseEmailList(value: string): { address: string; name?: string }[] {
  return value
    .split(/[,;]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const match = part.match(/^(.+?)\s*<([^>]+)>$/);
      if (match) {
        return { name: match[1].trim(), address: match[2].trim() };
      }
      return { address: part };
    });
}

export function formatEmailAddress(addr: { address: string; name?: string }): string {
  if (addr.name) return `${addr.name} <${addr.address}>`;
  return addr.address;
}
