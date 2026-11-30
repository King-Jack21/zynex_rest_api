import { telegramCallbackSchema } from "@/lib/validators";
import { answerCallbackQuery, clearCallbackKeyboard } from "@/lib/telegram";
import { adjustQuota, consumeRateLimit, getTransaction, markTransaction } from "@/lib/redis";
import { getPackageById } from "@/config/pricing";
import { RATE_LIMITS } from "@/config/constants";

/**
 * Webhook Telegram: tombol inline Approve / Reject pada bukti pembayaran.
 * Selalu mengembalikan 200 agar Telegram tidak mengulang delivery berlebihan.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = telegramCallbackSchema.safeParse(body);
    if (!parsed.success) return Response.json({ ok: true, ignored: true });

    const { callback_query } = parsed.data;
    const identity = String(callback_query.from.id);
    const rate = await consumeRateLimit(
      RATE_LIMITS.telegramWebhook.label,
      RATE_LIMITS.telegramWebhook.max,
      RATE_LIMITS.telegramWebhook.windowSec,
      identity,
    );
    if (!rate.allowed) return Response.json({ ok: true, ignored: "rate-limited" });

    const [action, transactionId] = callback_query.data.split(":");
    const transaction = await getTransaction(transactionId);

    if (!transaction || transaction.status !== "PENDING") {
      await answerCallbackQuery(callback_query.id, "Transaksi tidak ditemukan atau sudah diproses.", true);
      return Response.json({ ok: true });
    }

    const chatId = callback_query.message?.chat.id;
    const messageId = callback_query.message?.message_id;

    if (action === "approve") {
      const pkg = getPackageById(transaction.packageId);
      if (pkg) await adjustQuota(transaction.email, pkg.requests);
      await markTransaction(transactionId, {
        status: "PAID",
        paidAt: Date.now(),
        reviewer: String(callback_query.from.id),
      });
      await answerCallbackQuery(
        callback_query.id,
        `Disetujui. Kuota ${pkg?.requests.toLocaleString("id-ID") ?? 0} request ditambahkan.`,
      );
    } else {
      await markTransaction(transactionId, {
        status: "REJECTED",
        rejectedAt: Date.now(),
        reviewer: String(callback_query.from.id),
      });
      await answerCallbackQuery(callback_query.id, "Bukti ditolak. User dapat mengunggah ulang bukti yang valid.", true);
    }

    if (chatId !== undefined && messageId !== undefined) {
      await clearCallbackKeyboard(chatId, messageId);
    }

    return Response.json({ ok: true });
  } catch (error) {
    console.error("[telegram/webhook]", error);
    return Response.json({ ok: true });
  }
}
