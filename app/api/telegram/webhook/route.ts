// app/api/telegram/webhook/route.ts
import { telegramCallbackSchema } from "@/lib/validators";
import { answerCallbackQuery, clearCallbackKeyboard, sendOwnerMessage } from "@/lib/telegram";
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
    
    // Debugging: kalo lo mau liat isi body yang masuk dari Telegram
    // console.log("[telegram/webhook] body:", JSON.stringify(body));

    const parsed = telegramCallbackSchema.safeParse(body);
    if (!parsed.success) {
      console.error("[telegram/webhook] Schema validation failed:", parsed.error);
      return Response.json({ ok: true, ignored: true });
    }

    const { callback_query } = parsed.data;
    
    // 1. JAWAB TELEGRAM DULU BIAR GAK TIMEOUT
    // Kita jawab pake text kosong, nanti kita edit pesannya kalo udah sukses
    await answerCallbackQuery(callback_query.id, "Memproses...");

    const identity = String(callback_query.from.id);
    const rate = await consumeRateLimit(
      RATE_LIMITS.telegramWebhook.label,
      RATE_LIMITS.telegramWebhook.max,
      RATE_LIMITS.telegramWebhook.windowSec,
      identity,
    );
    
    if (!rate.allowed) {
      await sendOwnerMessage("⚠️ Rate limit: Terlalu banyak klik. Tunggu sebentar.");
      return Response.json({ ok: true, ignored: "rate-limited" });
    }

    const [action, transactionId] = callback_query.data.split(":");
    const transaction = await getTransaction(transactionId);

    const chatId = callback_query.message?.chat.id;
    const messageId = callback_query.message?.message_id;

    if (!transaction || transaction.status !== "PENDING") {
      await sendOwnerMessage(`❌ Transaksi <code>${transactionId}</code> tidak ditemukan atau sudah diproses.`);
      return Response.json({ ok: true });
    }

    if (action === "approve") {
      const pkg = getPackageById(transaction.packageId);
      if (pkg) await adjustQuota(transaction.email, pkg.requests);
      
      await markTransaction(transactionId, {
        status: "PAID",
        paidAt: Date.now(),
        reviewer: String(callback_query.from.id),
      });
      
      // Hapus keyboard biar gak bisa diklik 2x
      if (chatId !== undefined && messageId !== undefined) {
        await clearCallbackKeyboard(chatId, messageId);
      }

      // Kirim notif sukses sebagai pesan baru
      await sendOwnerMessage(
        `✅ <b>Disetujui</b>\nTransaksi: <code>${transactionId}</code>\nUser: ${transaction.email}\nKuota ditambahkan: ${pkg?.requests.toLocaleString("id-ID") ?? 0} request.`
      );

    } else if (action === "reject") {
      await markTransaction(transactionId, {
        status: "REJECTED",
        rejectedAt: Date.now(),
        reviewer: String(callback_query.from.id),
      });

      if (chatId !== undefined && messageId !== undefined) {
        await clearCallbackKeyboard(chatId, messageId);
      }

      await sendOwnerMessage(
        `❌ <b>Ditolak</b>\nTransaksi: <code>${transactionId}</code>\nUser: ${transaction.email}\nUser dapat mengunggah ulang bukti yang valid.`
      );
    } else {
      await sendOwnerMessage(`⚠️ Aksi tidak dikenal: <code>${action}</code>`);
    }

    return Response.json({ ok: true });
  } catch (error) {
    console.error("[telegram/webhook]", error);
    return Response.json({ ok: true });
  }
}
