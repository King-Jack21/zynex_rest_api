// app/api/tempmail/webhook/route.ts
import { NextResponse } from "next/server";
import { getInboxByEmail, saveTempMailMessage } from "@/lib/tempmail/redis";
import { sanitizeEmailHtml } from "@/lib/tempmail/utils";
import type { TempMailMessage } from "@/types";

const WEBHOOK_SECRET = process.env.TEMPMAIL_WEBHOOK_SECRET || "";
const TTL_MINUTES = Number(process.env.TEMPMAIL_TTL_MINUTES || 10080);
const TTL_SECONDS = TTL_MINUTES * 60;

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get("x-webhook-secret");
    if (authHeader !== WEBHOOK_SECRET) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { to, from, subject, text, html, attachments } = body;

    if (!to || !from) {
      return NextResponse.json({ error: "Missing to/from" }, { status: 400 });
    }

    const inbox = await getInboxByEmail(to);
    if (!inbox) {
      return NextResponse.json({ success: true, ignored: true });
    }

    const msg: TempMailMessage = {
      id: crypto.randomUUID(),
      inboxId: inbox.id,
      from,
      to,
      subject: subject || "(Tanpa Subject)",
      text: text || "",
      html: sanitizeEmailHtml(html || ""),
      receivedAt: Date.now(),
      attachments: attachments || [],
    };

    await saveTempMailMessage(msg, TTL_SECONDS);

    return NextResponse.json({ success: true, messageId: msg.id });
  } catch (error) {
    console.error("[tempmail/webhook]", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
