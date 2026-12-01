// app/api/tempmail/delete/route.ts
import { NextResponse } from "next/server";
import { getInboxByToken, deleteInbox } from "@/lib/tempmail/redis";

export async function DELETE(request: Request) {
  const token = request.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return NextResponse.json({ success: false, error: { code: "UNAUTHORIZED" } }, { status: 401 });

  const inbox = await getInboxByToken(token);
  if (!inbox) return NextResponse.json({ success: false, error: { code: "INBOX_NOT_FOUND" } }, { status: 404 });

  await deleteInbox(inbox);
  return NextResponse.json({ success: true, message: "Inbox dihapus permanen." });
}
