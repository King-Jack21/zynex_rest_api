// app/api/tempmail/inbox/route.ts
import { NextResponse } from "next/server";
import { getInboxByToken, getInboxMessages } from "@/lib/tempmail/redis";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.replace("Bearer ", "");
  
  if (!token) {
    return NextResponse.json({ success: false, error: { code: "UNAUTHORIZED", message: "Token diperlukan." } }, { status: 401 });
  }

  const inbox = await getInboxByToken(token);
  if (!inbox) {
    return NextResponse.json({ success: false, error: { code: "INBOX_NOT_FOUND", message: "Inbox tidak ditemukan atau sudah kedaluwarsa." } }, { status: 404 });
  }

  const messages = await getInboxMessages(inbox.id);
  return NextResponse.json({ success: true, data: { inbox, messages } });
}
