// app/api/payment/proof/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getProfile, getTransaction, getPaymentProof } from "@/lib/redis";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user?.email) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const profile = await getProfile(session.user.email);
  if (!profile) return new NextResponse("Forbidden", { status: 403 });

  const transaction = await getTransaction(params.id);
  if (!transaction) return new NextResponse("Not Found", { status: 404 });

  // Kalo bukan owner dan bukan pemilik transaksi, block
  if (profile.role !== "owner" && transaction.email !== profile.email) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const proof = await getPaymentProof(params.id);
  if (!proof || !proof.base64) {
    return new NextResponse("No Image", { status: 404 });
  }

  // Decode base64 ke Buffer, kirim sebagai image
  const buffer = Buffer.from(proof.base64, "base64");

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": proof.mime || "image/jpeg",
      "Cache-Control": "private, max-age=3600",
    },
  });
}
