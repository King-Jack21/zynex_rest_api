// app/api/tempmail/create/route.ts
import { NextResponse } from "next/server";
import { consumeRateLimit } from "@/lib/redis";
import { saveTempMailInbox } from "@/lib/tempmail/redis";
import { generateRandomUsername, generateSecureToken } from "@/lib/tempmail/utils";
import type { TempMailInbox } from "@/types";

const TEMPMAIL_DOMAIN = process.env.TEMPMAIL_DOMAIN || "mail.zynex-apis.biz.id";
const TTL_MINUTES = Number(process.env.TEMPMAIL_TTL_MINUTES || 10080); 
const TTL_SECONDS = TTL_MINUTES * 60;

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for") || "unknown";
    const rate = await consumeRateLimit("tempmail_create", 5, 86400, ip);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: { code: "RATE_LIMITED", message: "Batas pembuatan email tercapai. Coba lagi besok." } },
        { status: 429 }
      );
    }

    const username = generateRandomUsername(10);
    const email = `${username}@${TEMPMAIL_DOMAIN}`;
    const token = generateSecureToken();
    const now = Date.now();

    const inbox: TempMailInbox = {
      id: crypto.randomUUID(),
      email,
      token,
      createdAt: now,
      expiresAt: now + TTL_SECONDS * 1000,
    };

    await saveTempMailInbox(inbox, TTL_SECONDS);

    return NextResponse.json({ success: true, data: inbox });
  } catch (error) {
    console.error("[tempmail/create]", error);
    return NextResponse.json({ success: false, error: { code: "INTERNAL_ERROR", message: "Gagal membuat inbox." } }, { status: 500 });
  }
}
