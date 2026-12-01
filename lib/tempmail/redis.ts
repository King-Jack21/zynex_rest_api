// lib/tempmail/redis.ts
import { redis2 } from "../redis";
import type { TempMailInbox, TempMailMessage } from "@/types";

const INBOX_PREFIX = "tempmail:inbox:";
const TOKEN_PREFIX = "tempmail:token:";
const EMAIL_PREFIX = "tempmail:email:";
const MSGS_PREFIX = "tempmail:msgs:";

export async function saveTempMailInbox(inbox: TempMailInbox, ttlSeconds: number) {
  const pipeline = redis2.pipeline();
  pipeline.hset(INBOX_PREFIX + inbox.id, {
    email: inbox.email,
    token: inbox.token,
    createdAt: inbox.createdAt,
    expiresAt: inbox.expiresAt,
  });
  pipeline.expire(INBOX_PREFIX + inbox.id, ttlSeconds);
  pipeline.set(TOKEN_PREFIX + inbox.token, inbox.id, { ex: ttlSeconds });
  pipeline.set(EMAIL_PREFIX + inbox.email.toLowerCase(), inbox.id, { ex: ttlSeconds });
  await pipeline.exec();
}

export async function getInboxByToken(token: string): Promise<TempMailInbox | null> {
  const inboxId = await redis2.get<string>(TOKEN_PREFIX + token);
  if (!inboxId) return null;

  const data = await redis2.hgetall<Record<string, any>>(INBOX_PREFIX + inboxId);
  if (!data || !data.email) return null;

  return {
    id: inboxId,
    email: data.email,
    token: token,
    createdAt: Number(data.createdAt),
    expiresAt: Number(data.expiresAt),
  };
}

export async function getInboxByEmail(email: string): Promise<TempMailInbox | null> {
  const inboxId = await redis2.get<string>(EMAIL_PREFIX + email.toLowerCase());
  if (!inboxId) return null;
  
  const data = await redis2.hgetall<Record<string, any>>(INBOX_PREFIX + inboxId);
  if (!data || !data.email) return null;
  
  return {
    id: inboxId,
    email: data.email,
    token: data.token,
    createdAt: Number(data.createdAt),
    expiresAt: Number(data.expiresAt),
  };
}

export async function saveTempMailMessage(msg: TempMailMessage, ttlSeconds: number) {
  const pipeline = redis2.pipeline();
  pipeline.set(MSGS_PREFIX + "detail:" + msg.id, JSON.stringify(msg), { ex: ttlSeconds });
  pipeline.lpush(MSGS_PREFIX + "list:" + msg.inboxId, msg.id);
  pipeline.expire(MSGS_PREFIX + "list:" + msg.inboxId, ttlSeconds);
  await pipeline.exec();
}

export async function getInboxMessages(inboxId: string): Promise<TempMailMessage[]> {
  const ids = await redis2.lrange<string>(MSGS_PREFIX + "list:" + inboxId, 0, -1);
  if (!ids || ids.length === 0) return [];

  const pipeline = redis2.pipeline();
  for (const id of ids) {
    pipeline.get(MSGS_PREFIX + "detail:" + id);
  }
  const results = await pipeline.exec();
  
  const messages: TempMailMessage[] = [];
  for (const res of results) {
    if (typeof res === "string") {
      try { messages.push(JSON.parse(res)); } catch {}
    }
  }
  return messages;
}

export async function getMessage(inboxId: string, msgId: string): Promise<TempMailMessage | null> {
  const raw = await redis2.get<string>(MSGS_PREFIX + "detail:" + msgId);
  if (!raw) return null;
  const msg = JSON.parse(raw) as TempMailMessage;
  if (msg.inboxId !== inboxId) return null;
  return msg;
}

export async function deleteMessage(inboxId: string, msgId: string) {
  const pipeline = redis2.pipeline();
  pipeline.del(MSGS_PREFIX + "detail:" + msgId);
  pipeline.lrem(MSGS_PREFIX + "list:" + inboxId, 0, msgId);
  await pipeline.exec();
}

export async function deleteInbox(inbox: TempMailInbox) {
  const pipeline = redis2.pipeline();
  pipeline.del(INBOX_PREFIX + inbox.id);
  pipeline.del(TOKEN_PREFIX + inbox.token);
  pipeline.del(EMAIL_PREFIX + inbox.email.toLowerCase());
  pipeline.del(MSGS_PREFIX + "list:" + inbox.id);
  await pipeline.exec();
    }
