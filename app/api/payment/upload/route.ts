// app/api/payment/upload/route.ts
import { auth } from "@/lib/auth";
import { getPackageById } from "@/config/pricing";
import { paymentUploadSchema, PROOF_LIMITS } from "@/lib/validators";
import { generateTransactionId, isAllowedProofMime } from "@/lib/utils";
import {
  consumeRateLimit,
  getProfile,
  savePaymentProof,
  saveTransaction,
} from "@/lib/redis";
import { approvalKeyboard, sendOwnerProofPhoto } from "@/lib/telegram";
import { RATE_LIMITS, TX_EXPIRY_MS } from "@/config/constants";
import type { Transaction } from "@/types";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return Response.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "Sesi tidak ditemukan. Silakan masuk." } },
        { status: 401 },
      );
    }

    const profile = await getProfile(session.user.email);
    if (!profile) {
      return Response.json(
        { success: false, error: { code: "PROFILE_NOT_FOUND", message: "Profil pengguna tidak ditemukan." } },
        { status: 404 },
      );
    }

    const identity = request.headers.get("x-forwarded-for") ?? profile.email;
    const rate = await consumeRateLimit(
      RATE_LIMITS.paymentUpload.label,
      RATE_LIMITS.paymentUpload.max,
      RATE_LIMITS.paymentUpload.windowSec,
      identity,
    );
    if (!rate.allowed) {
      return Response.json(
        { success: false, error: { code: "RATE_LIMITED", message: "Terlalu banyak unggahan. Coba lagi dalam semenit." } },
        { status: 429 },
      );
    }

    const form = await request.formData();
    const packageId = String(form.get("packageId") ?? "");
    const parsed = paymentUploadSchema.safeParse({ packageId });
    if (!parsed.success) {
      return Response.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Paket tidak valid." } },
        { status: 400 },
      );
    }

    const pkg = getPackageById(packageId);
    if (!pkg) {
      return Response.json(
        { success: false, error: { code: "PACKAGE_NOT_FOUND", message: "Paket tidak ditemukan." } },
        { status: 404 },
      );
    }

    const file = form.get("file");
    if (!(file instanceof File)) {
      return Response.json(
        { success: false, error: { code: "FILE_REQUIRED", message: "Bukti pembayaran wajib diunggah." } },
        { status: 400 },
      );
    }
    if (!isAllowedProofMime(file.type)) {
      return Response.json(
        { success: false, error: { code: "INVALID_FILE_TYPE", message: "Format file harus JPG, PNG, atau WEBP." } },
        { status: 400 },
      );
    }
    if (file.size > PROOF_LIMITS.maxBytes) {
      return Response.json(
        { success: false, error: { code: "FILE_TOO_LARGE", message: "Ukuran bukti maksimal 2 MB." } },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const transactionId = generateTransactionId();
    const now = Date.now();

    const transaction: Transaction = {
      id: transactionId,
      email: profile.email,
      name: profile.name,
      packageId: pkg.id,
      packageName: pkg.name,
      requests: pkg.requests,
      durationDays: pkg.durationDays,
      price: pkg.price,
      status: "PENDING",
      proofRef: transactionId, // <--- TAMBAHIN INI BIAR FOTO MUNCUL
      proofMime: file.type,
      createdAt: now,
      expiresAt: now + TX_EXPIRY_MS,
    };

    await saveTransaction(transaction);
    await savePaymentProof(transactionId, buffer.toString("base64"), file.type);

    const caption = [
      "<b>Transaksi baru menunggu approval</b>",
      `Paket: <b>${pkg.name}</b>`,
      `Request: ${pkg.requests.toLocaleString("id-ID")} · aktif ${pkg.durationDays} hari`,
      `Total: <b>Rp${pkg.price.toLocaleString("id-ID")}</b>`,
      `User: ${profile.name} (${profile.email})`,
      `ID: <code>${transactionId}</code>`,
    ].join("\n");

    await sendOwnerProofPhoto(buffer, caption, approvalKeyboard(transactionId));

    return Response.json({
      success: true,
      data: { transactionId, status: "PENDING", expiresAt: transaction.expiresAt },
    });
  } catch (error) {
    console.error("[payment/upload]", error);
    return Response.json(
      { success: false, error: { code: "UPLOAD_FAILED", message: "Gagal memproses bukti pembayaran. Coba lagi." } },
      { status: 500 },
    );
  }
}

/** Cegah method lain masuk ke route unggah. */
export async function GET() {
  return Response.json(
    { success: false, error: { code: "METHOD_NOT_ALLOWED", message: "Gunakan POST pada endpoint ini." } },
    { status: 405, headers: { Allow: "POST" } },
  );
}
