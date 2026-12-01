import type { Role, TransactionStatus } from "@/types";

/* ------------------------------------------------------------------ */
/* Brand & public metadata                                             */
/* ------------------------------------------------------------------ */

export const SITE = {
  name: "Zynex",
  brand: "ZY REST API",
  shortName: "Zynex",
  tagline: "API Instan untuk Bot Kamu.",
  description:
    "Gateway REST API terkelola untuk bot WhatsApp, Telegram, dan Discord. Beli paket, satu API key, puluhan endpoint siap pakai.",
} as const;

/* ------------------------------------------------------------------ */
/* Roles                                                               */
/* ------------------------------------------------------------------ */

export const ROLE: Record<"OWNER" | "USER", Role> = {
  OWNER: "owner",
  USER: "user",
};

/* ------------------------------------------------------------------ */
/* Transaction statuses & visual metadata (dashboard pills)            */
/* ------------------------------------------------------------------ */

export const TX_STATUS: Record<Uppercase<TransactionStatus>, TransactionStatus> = {
  PENDING: "PENDING",
  PAID: "PAID",
  EXPIRED: "EXPIRED",
  REJECTED: "REJECTED",
};

export const TX_META: Record<
  TransactionStatus,
  { label: string; pillClass: string; dotClass: string }
> = {
  PENDING: {
    label: "Menunggu Konfirmasi",
    pillClass: "bg-amber-50 text-amber-700 border border-amber-200",
    dotClass: "bg-amber-500",
  },
  PAID: {
    label: "Dibayar",
    pillClass: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    dotClass: "bg-success",
  },
  EXPIRED: {
    label: "Kedaluwarsa",
    pillClass: "bg-neutral-100 text-muted border border-line",
    dotClass: "bg-muted",
  },
  REJECTED: {
    label: "Ditolak",
    pillClass: "bg-red-50 text-danger border border-red-200",
    dotClass: "bg-danger",
  },
};

/* ------------------------------------------------------------------ */
/* Redis key builders. Redis 1 = profiles/keys, Redis 2 = business.    */
/* ------------------------------------------------------------------ */

export const KEYS = {
  userProfile: (email: string) => `user:${email}`,
  apiKeySet: "api_keys",
  apiKeyIndex: (apiKey: string) => `key:${apiKey}`,
  transaction: (id: string) => `trx:${id}`,
  pendingTransactions: "trx:pending",
  allTransactions: "trx:all",
  requestLogs: (email: string) => `logs:${email}`,
  globalLogs: "logs:global",
  telegramState: (chatId: string | number) => `tg:state:${chatId}`,
  rateLimit: (bucket: string) => `rl:${bucket}`,
  notifications: (email: string) => `notif:${email}`,
} as const;

/* ------------------------------------------------------------------ */
/* Business constants                                                  */
/* ------------------------------------------------------------------ */

export const TX_EXPIRY_MS = 24 * 60 * 60 * 1000;
export const API_KEY_PREFIX = "zynex_api_";
export const API_KEY_RANDOM_LENGTH = 4;
export const DEFAULT_USER_LIMIT = 0;
export const UPSTREAM_TIMEOUT_MS = 10_000;
export const PAGE_SIZE = 8;

export const PROOF_MAX_BYTES = 2 * 1024 * 1024;
export const PROOF_ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export const RATE_LIMITS = {
  auth: { windowSec: 60, max: 10, label: "auth" },
  paymentUpload: { windowSec: 60, max: 5, label: "payment-upload" },
  telegramWebhook: { windowSec: 60, max: 60, label: "telegram-webhook" },
  proxy: { windowSec: 60, max: 120, label: "proxy" },
  tempmailCreate: { windowSec: 86400, max: 5, label: "tempmail-create" },
} as const;

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */

export const PUBLIC_NAV = [
  { label: "Beranda", href: "/" },
  { label: "Fitur", href: "/#fitur" },
  { label: "Cara Kerja", href: "/#cara-kerja" },
  { label: "Harga", href: "/pricing" },
  { label: "Temp Mail", href: "/tempmail" }, // Baru
] as const;

export const DASHBOARD_NAV = [
  { title: "Overview", href: "/dashboard", icon: "layout-dashboard", exact: true },
  { title: "API Docs", href: "/dashboard/api-docs", icon: "book-open", exact: false },
  { title: "Temp Mail", href: "/dashboard/tempmail", icon: "mail", exact: false }, // Baru
  { title: "Riwayat", href: "/dashboard/history", icon: "history", exact: false },
  { title: "Pengaturan", href: "/dashboard/settings", icon: "settings", exact: false },
] as const;

export const MARQUEE_ITEMS = [
  "ai-detector",
  "aio",
  "quran",
  "tiktok",
  "youtube",
  "instagram",
  "facebook",
  "an1-get",
  "brat",
  "waifu",
  "qrcode",
  "jadian",
  "cerita-hantu",
  "cek-ongkir",
];

export const SUPPORT_TELEGRAM_URL = "https://t.me/zynex_proo";
