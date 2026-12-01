// app/api/payment/verify/route.ts
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { getProfile, getTransaction, markTransaction, adjustQuota } from "@/lib/redis";
import { getPackageById } from "@/config/pricing";

const verifySchema = z.object({
  transactionId: z.string().min(1),
  action: z.enum(["approve", "reject"]),
});

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const profile = await getProfile(session.user.email);
    if (!profile || profile.role !== "owner") {
      return NextResponse.json({ error: "Forbidden: Owner only" }, { status: 403 });
    }

    const body = await request.json().catch(() => null);
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const { transactionId, action } = parsed.data;
    const transaction = await getTransaction(transactionId);

    if (!transaction) {
      return NextResponse.json({ error: "Transaksi tidak ditemukan" }, { status: 404 });
    }
    if (transaction.status !== "PENDING") {
      return NextResponse.json({ error: "Transaksi sudah diproses" }, { status: 400 });
    }

    if (action === "approve") {
      const pkg = getPackageById(transaction.packageId);
      if (pkg) await adjustQuota(transaction.email, pkg.requests);
      
      await markTransaction(transactionId, {
        status: "PAID",
        paidAt: Date.now(),
        reviewer: profile.email, // Pake email owner sebagai reviewer dari web
      });
    } else {
      await markTransaction(transactionId, {
        status: "REJECTED",
        rejectedAt: Date.now(),
        reviewer: profile.email,
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[payment/verify]", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
