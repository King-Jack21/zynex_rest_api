// lib/redis.ts
import { Redis } from "@upstash/redis";
import { env } from "./env";
import { KEYS } from "@/config/constants";
import type { RequestLogEntry, Transaction, UserProfile } from "@/types";

/**
 * Dua klien Upstash yang terpisah.
 * redis1 -> profil pengguna, API key, kuota.
 * redis2 -> transaksi, log request, bukti pembayaran, state Telegram, rate limit.
 * Jangan mencampur key antar klien.
 */
export const redis1 = new Redis({
  url: env.UPSTASH_REDIS_REST_URL_1,
  token: env.UPSTASH_REDIS_REST_TOKEN_1,
});

export const redis2 = new Redis({
  url: env.UPSTASH_REDIS_REST_URL_2,
  token: env.UPSTASH_REDIS_REST_TOKEN_2,
});

/* ================= Redis 1: profiles & keys ================= */

export async function getProfile(email: string): Promise<UserProfile | null> {
  const raw = await redis1.hgetall<Record<string, string>>(KEYS.userProfile(email));
  if (!raw || !raw.apiKey) return null;
  return {
    email,
    name: raw.name || email,
    image: raw.image || undefined,
    role: raw.role === "owner" ? "owner" : "user",
    apiKey: raw.apiKey,
    limit: Number(raw.limit ?? 0),
    usedRequests: Number(raw.usedRequests ?? 0),
    createdAt: raw.createdAt ?? new Date().toISOString(),
  };
}

export async function saveProfile(profile: UserProfile): Promise<void> {
  await redis1.hset(KEYS.userProfile(profile.email), {
    name: profile.name,
    image: profile.image ?? "",
    role: profile.role,
    apiKey: profile.apiKey,
    limit: profile.limit,
    usedRequests: profile.usedRequests,
    createdAt: profile.createdAt,
  });
  await redis1.sadd(KEYS.apiKeySet, profile.apiKey);
  await redis1.set(KEYS.apiKeyIndex(profile.apiKey), profile.email);
}

export async function emailByApiKey(apiKey: string): Promise<string | null> {
  return redis1.get<string>(KEYS.apiKeyIndex(apiKey));
}

export async function adjustQuota(email: string, delta: number): Promise<number> {
  return redis1.hincrby(KEYS.userProfile(email), "limit", delta);
}

export async function bumpUsedRequests(email: string, delta = 1): Promise<number> {
  return redis1.hincrby(KEYS.userProfile(email), "usedRequests", delta);
}

export async function replaceApiKey(email: string, oldKey: string, newKey: string): Promise<void> {
  await redis1.srem(KEYS.apiKeySet, oldKey);
  await redis1.del(KEYS.apiKeyIndex(oldKey));
  await redis1.hset(KEYS.userProfile(email), { apiKey: newKey });
  await redis1.sadd(KEYS.apiKeySet, newKey);
  await redis1.set(KEYS.apiKeyIndex(newKey), email);
}

/* ================= Redis 2: transactions & logs ================= */

function txRecord(tx: Partial<Transaction>): Record<string, string | number | boolean> {
  const record: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(tx)) {
    if (value === undefined) continue;
    record[key] = value as string | number | boolean;
  }
  return record;
}

export async function saveTransaction(tx: Transaction): Promise<void> {
  await redis2.hset(KEYS.transaction(tx.id), txRecord(tx));
  await redis2.sadd(KEYS.allTransactions, tx.id);
  if (tx.status === "PENDING") await redis2.sadd(KEYS.pendingTransactions, tx.id);
}

export async function getTransaction(id: string): Promise<Transaction | null> {
  const raw = await redis2.hgetall<Record<string, string | number>>(KEYS.transaction(id));
  if (!raw || !raw.id) return null;
  return {
    id: String(raw.id),
    email: String(raw.email),
    name: String(raw.name),
    packageId: String(raw.packageId),
    packageName: String(raw.packageName),
    requests: Number(raw.requests),
    durationDays: Number(raw.durationDays),
    price: Number(raw.price),
    status: (raw.status as Transaction["status"]) ?? "PENDING",
    proofRef: raw.proofRef ? String(raw.proofRef) : undefined,
    proofMime: raw.proofMime ? String(raw.proofMime) : undefined,
    note: raw.note ? String(raw.note) : undefined,
    createdAt: Number(raw.createdAt),
    expiresAt: Number(raw.expiresAt),
    paidAt: raw.paidAt ? Number(raw.paidAt) : undefined,
    rejectedAt: raw.rejectedAt ? Number(raw.rejectedAt) : undefined,
    reviewer: raw.reviewer ? String(raw.reviewer) : undefined,
  };
}

export async function markTransaction(id: string, patch: Partial<Transaction>): Promise<void> {
  await redis2.hset(KEYS.transaction(id), txRecord(patch));
  if (patch.status && patch.status !== "PENDING") {
    await redis2.srem(KEYS.pendingTransactions, id);
  }
}

export async function listTransactions(email?: string): Promise<Transaction[]> {
  const ids = (await redis2.smembers(KEYS.allTransactions)) as string[];
  const rows: Transaction[] = [];
  for (const id of ids) {
    const tx = await getTransaction(id);
    if (tx && (!email || tx.email === email)) rows.push(tx);
  }
  return rows.sort((a, b) => b.createdAt - a.createdAt);
}

export async function pushRequestLog(entry: RequestLogEntry): Promise<void> {
  await redis2.lpush(KEYS.requestLogs(entry.email), JSON.stringify(entry));
  await redis2.ltrim(KEYS.requestLogs(entry.email), 0, 199);
  await redis2.lpush(KEYS.globalLogs, JSON.stringify(entry));
  await redis2.ltrim(KEYS.globalLogs, 0, 499);
}

export async function getRequestLogs(email: string, limit = 25): Promise<RequestLogEntry[]> {
  // Upstash otomatis nge-parse JSON dari Redis. jangan di-JSON.parse lagi.
  const rows = (await redis2.lrange<RequestLogEntry>(KEYS.requestLogs(email), 0, limit - 1)) ?? [];
  return rows;
}

export async function consumeRateLimit(
  bucket: string,
  max: number,
  windowSec: number,
  identity: string,
): Promise<{ allowed: boolean; remaining: number; count: number }> {
  const key = `${KEYS.rateLimit(bucket)}:${identity}`;
  const count = await redis2.incr(key);
  if (count === 1) await redis2.expire(key, windowSec);
  return { allowed: count <= max, remaining: Math.max(0, max - count), count };
}

/* ---------------- payment proof blob ---------------- */

export async function savePaymentProof(id: string, base64: string, mime: string): Promise<void> {
  await redis2.set(`proof:${id}`, JSON.stringify({ mime, base64 }), { ex: 86_400 });
}

export async function getPaymentProof(id: string): Promise<{ mime: string; base64: string } | null> {
  const raw = await redis2.get<string>(`proof:${id}`);
  if (!raw) return null;
  return JSON.parse(raw) as { mime: string; base64: string };
}
