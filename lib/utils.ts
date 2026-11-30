import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { API_KEY_PREFIX, API_KEY_RANDOM_LENGTH, PROOF_ALLOWED_TYPES } from "@/config/constants";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/* ---------------- identifiers ---------------- */

export function randomAlphanumeric(length: number): string {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let output = "";
  for (const byte of bytes) output += chars[byte % chars.length];
  return output;
}

export function generateApiKey(): string {
  return `${API_KEY_PREFIX}${randomAlphanumeric(API_KEY_RANDOM_LENGTH)}`;
}

export function generateTransactionId(): string {
  return `trx_${Date.now()}_${randomAlphanumeric(6)}`;
}

export function maskApiKey(apiKey: string): string {
  if (!apiKey.startsWith(API_KEY_PREFIX)) return "••••••••••••";
  const tail = apiKey.slice(API_KEY_PREFIX.length);
  const visible = tail.slice(-2);
  return `${API_KEY_PREFIX}${"•".repeat(Math.max(0, tail.length - 2))}${visible}`;
}

/* ---------------- formatting ---------------- */

export function formatIDR(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("id-ID").format(value);
}

export function formatDateTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
}

export function timeAgo(timestamp: number | string): string {
  const ts = typeof timestamp === "string" ? Date.parse(timestamp) : timestamp;
  const diff = Date.now() - ts;
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "Baru saja";
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} hari lalu`;
  return new Date(ts).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

/* ---------------- validation helpers ---------------- */

export function isAllowedProofMime(mime: string): boolean {
  return (PROOF_ALLOWED_TYPES as readonly string[]).includes(mime);
}
