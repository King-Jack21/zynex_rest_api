// app/api/tempmail/message/[id]/route.ts
import { NextResponse } from "next/server";
import { getInboxByToken, getMessage, deleteMessage } from "@/lib/tempmail/redis";

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const token = request.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return NextResponse.json({ success: false, error: { code: "UNAUTHORIZED" } }, { status: 401 });

  const inbox = await getInboxByToken(token);
  if (!inbox) return NextResponse.json({ success: false, error: { code: "INBOX_NOT_FOUND" } }, { status: 404 });

  const msg = await getMessage(inbox.id, params.id);
  if (!msg) return NextResponse.json({ success: false, error: { code: "MESSAGE_NOT_FOUND" } }, { status: 404 });

  return NextResponse.json({ success: true, data: msg });
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const token = request.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return NextResponse.json({ success: false, error: { code: "UNAUTHORIZED" } }, { status: 401 });

  const inbox = await getInboxByToken(token);
  if (!inbox) return NextResponse.json({ success: false, error: { code: "INBOX_NOT_FOUND" } }, { status: 404 });

  await deleteMessage(inbox.id, params.id);
  return NextResponse.json({ success: true, message: "Pesan dihapus." });
                                      }
