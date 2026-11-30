// lib/env.ts
import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

const isBuild = process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD;

/**
 * Fallback dummy khusus fase build.
 * Tujuannya supaya `next build` bisa lolos walau env belum diisi.
 * Nilai-nilai ini TIDAK dipakai di runtime production — kalau env kosong
 * saat runtime, aplikasi tetap akan error saat dipanggil (sesuai harapan).
 */
function buildFallback(value: string | undefined, dummy: string): string | undefined {
  if (isBuild) return value && value.length > 0 ? value : dummy;
  return value;
}

/**
 * Fail-fast environment validation.
 * Server variables are never exposed to the client; only NEXT_PUBLIC_* are.
 * Add a variable here in BOTH the schema and runtimeEnv when introducing it.
 */
export const env = createEnv({
  server: {
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

    NEXTAUTH_URL: z.string().url("NEXTAUTH_URL harus berupa URL yang valid"),
    NEXTAUTH_SECRET: z
      .string()
      .min(32, "NEXTAUTH_SECRET minimal 32 karakter (openssl rand -hex 32)"),
    GOOGLE_CLIENT_ID: z.string().min(1, "GOOGLE_CLIENT_ID wajib diisi"),
    GOOGLE_CLIENT_SECRET: z.string().min(1, "GOOGLE_CLIENT_SECRET wajib diisi"),
    OWNER_EMAIL: z.string().email("OWNER_EMAIL harus berupa email valid"),

    UPSTASH_REDIS_REST_URL_1: z.string().url("UPSTASH_REDIS_REST_URL_1 tidak valid"),
    UPSTASH_REDIS_REST_TOKEN_1: z.string().min(1, "UPSTASH_REDIS_REST_TOKEN_1 wajib diisi"),
    UPSTASH_REDIS_REST_URL_2: z.string().url("UPSTASH_REDIS_REST_URL_2 tidak valid"),
    UPSTASH_REDIS_REST_TOKEN_2: z.string().min(1, "UPSTASH_REDIS_REST_TOKEN_2 wajib diisi"),

    NEOXR_BASE_URL: z.string().url("NEOXR_BASE_URL harus berupa URL yang valid"),
    NEOXR_API_KEY: z.string().min(1, "NEOXR_API_KEY wajib diisi"),

    TELEGRAM_BOT_TOKEN: z.string().min(1, "TELEGRAM_BOT_TOKEN wajib diisi"),
    TELEGRAM_OWNER_ID: z
      .string()
      .regex(/^\d+$/, "TELEGRAM_OWNER_ID harus berupa angka Telegram ID"),
  },
  client: {
    NEXT_PUBLIC_QRIS_IMAGE_URL: z.string().min(1),
    NEXT_PUBLIC_MERCHANT_NAME: z.string().min(1),
    NEXT_PUBLIC_SITE_URL: z.string().url("NEXT_PUBLIC_SITE_URL harus berupa URL yang valid"),
  },
  runtimeEnv: {
    NODE_ENV: process.env.NODE_ENV,

    NEXTAUTH_URL: buildFallback(process.env.NEXTAUTH_URL, "https://build.local"),
    NEXTAUTH_SECRET: buildFallback(
      process.env.NEXTAUTH_SECRET,
      "build-time-dummy-secret-minimal-32-characters",
    ),
    GOOGLE_CLIENT_ID: buildFallback(process.env.GOOGLE_CLIENT_ID, "build-dummy-google-id"),
    GOOGLE_CLIENT_SECRET: buildFallback(process.env.GOOGLE_CLIENT_SECRET, "build-dummy-google-secret"),
    OWNER_EMAIL: buildFallback(process.env.OWNER_EMAIL, "build@build.local"),

    UPSTASH_REDIS_REST_URL_1: buildFallback(
      process.env.UPSTASH_REDIS_REST_URL_1,
      "https://build-redis-1.local",
    ),
    UPSTASH_REDIS_REST_TOKEN_1: buildFallback(
      process.env.UPSTASH_REDIS_REST_TOKEN_1,
      "build-dummy-token-1",
    ),
    UPSTASH_REDIS_REST_URL_2: buildFallback(
      process.env.UPSTASH_REDIS_REST_URL_2,
      "https://build-redis-2.local",
    ),
    UPSTASH_REDIS_REST_TOKEN_2: buildFallback(
      process.env.UPSTASH_REDIS_REST_TOKEN_2,
      "build-dummy-token-2",
    ),

    NEOXR_BASE_URL: buildFallback(process.env.NEOXR_BASE_URL, "https://build-neoxr.local"),
    NEOXR_API_KEY: buildFallback(process.env.NEOXR_API_KEY, "build-dummy-neoxr-key"),

    TELEGRAM_BOT_TOKEN: buildFallback(process.env.TELEGRAM_BOT_TOKEN, "build-dummy-telegram-token"),
    TELEGRAM_OWNER_ID: buildFallback(process.env.TELEGRAM_OWNER_ID, "0"),

    NEXT_PUBLIC_QRIS_IMAGE_URL: buildFallback(
      process.env.NEXT_PUBLIC_QRIS_IMAGE_URL,
      "https://build-qris.local/qris.png",
    ),
    NEXT_PUBLIC_MERCHANT_NAME: buildFallback(
      process.env.NEXT_PUBLIC_MERCHANT_NAME,
      "Build Merchant",
    ),
    NEXT_PUBLIC_SITE_URL: buildFallback(
      process.env.NEXT_PUBLIC_SITE_URL,
      "https://build.local",
    ),
  },
  emptyStringAsUndefined: true,
  skipValidation: isBuild,
});
