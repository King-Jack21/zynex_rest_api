// lib/telegram.ts
import { env } from "./env";

export interface TelegramKeyboard {
  inline_keyboard: Array<Array<{ text: string; callback_data: string }>>;
}

interface TelegramResult {
  ok: boolean;
  result?: unknown;
  description?: string;
}

async function callMethod<T>(method: string, body: Record<string, unknown>): Promise<T> {
  const response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const json = (await response.json().catch(() => ({}))) as TelegramResult;
  if (!json.ok) throw new Error(json.description ?? `Telegram ${method} gagal diproses`);
  return json.result as T;
}

export function approvalKeyboard(transactionId: string): TelegramKeyboard {
  return {
    inline_keyboard: [
      [
        { text: "Setujui (PAID)", callback_data: `approve:${transactionId}` },
        { text: "Tolak", callback_data: `reject:${transactionId}` },
      ],
    ],
  };
}

export async function sendOwnerMessage(text: string, keyboard?: TelegramKeyboard): Promise<unknown> {
  return callMethod("sendMessage", {
    chat_id: env.TELEGRAM_OWNER_ID,
    text,
    parse_mode: "HTML",
    disable_web_page_preview: true,
    reply_markup: keyboard,
  });
}

export async function sendOwnerProofPhoto(
  buffer: Buffer,
  caption: string,
  keyboard: TelegramKeyboard,
): Promise<unknown> {
  const form = new FormData();
  form.append("chat_id", env.TELEGRAM_OWNER_ID);
  form.append("caption", caption);
  form.append("parse_mode", "HTML");
  form.append("reply_markup", JSON.stringify(keyboard));
  const bytes = new Uint8Array(buffer);
  form.append("photo", new Blob([bytes], { type: "image/jpeg" }), "bukti-pembayaran.jpg");

  const response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendPhoto`, {
    method: "POST",
    body: form,
    cache: "no-store",
  });
  const json = (await response.json().catch(() => ({}))) as TelegramResult;
  if (!json.ok) throw new Error(json.description ?? "Gagal mengirim bukti ke Telegram owner");
  return json.result;
}

export async function answerCallbackQuery(callbackQueryId: string, text?: string, showAlert = false): Promise<unknown> {
  return callMethod("answerCallbackQuery", {
    callback_query_id: callbackQueryId,
    text: text ?? "Berhasil diproses.",
    show_alert: showAlert,
  });
}

export async function clearCallbackKeyboard(chatId: string | number, messageId: number): Promise<unknown> {
  return callMethod("editMessageReplyMarkup", {
    chat_id: chatId,
    message_id: messageId,
    reply_markup: { inline_keyboard: [] },
  });
    }
