// lib/env.ts
import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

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

    NEXTAUTH_URL: process.env.NEXTAUTH_URL,
    NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
    OWNER_EMAIL: process.env.OWNER_EMAIL,

    UPSTASH_REDIS_REST_URL_1: process.env.UPSTASH_REDIS_REST_URL_1,
    UPSTASH_REDIS_REST_TOKEN_1: process.env.UPSTASH_REDIS_REST_TOKEN_1,
    UPSTASH_REDIS_REST_URL_2: process.env.UPSTASH_REDIS_REST_URL_2,
    UPSTASH_REDIS_REST_TOKEN_2: process.env.UPSTASH_REDIS_REST_TOKEN_2,

    NEOXR_BASE_URL: process.env.NEOXR_BASE_URL,
    NEOXR_API_KEY: process.env.NEOXR_API_KEY,

    TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN,
    TELEGRAM_OWNER_ID: process.env.TELEGRAM_OWNER_ID,

    NEXT_PUBLIC_QRIS_IMAGE_URL: process.env.NEXT_PUBLIC_QRIS_IMAGE_URL,
    NEXT_PUBLIC_MERCHANT_NAME: process.env.NEXT_PUBLIC_MERCHANT_NAME,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  },
  emptyStringAsUndefined: true,
  skipValidation: process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD,
});
