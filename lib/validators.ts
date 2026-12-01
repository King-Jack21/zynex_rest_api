// lib/validators.ts
import { z } from "zod";
import { getPackageById } from "@/config/pricing";
import { API_KEY_PREFIX, PROOF_MAX_BYTES } from "@/config/constants";

/* ---------------- payment upload ---------------- */

export const packageIdSchema = z
  .string()
  .min(1, "Pilih paket terlebih dahulu.")
  .refine((id) => Boolean(getPackageById(id)), { message: "Paket tidak ditemukan." });

export const paymentUploadSchema = z.object({
  packageId: packageIdSchema,
});

export type PaymentUploadInput = z.infer<typeof paymentUploadSchema>;

/* ---------------- gateway proxy ---------------- */

export const apiKeyHeaderSchema = z
  .string({ required_error: "Header x-api-key wajib diisi." })
  .min(API_KEY_PREFIX.length + 1, "Format API key tidak valid.")
  .startsWith(API_KEY_PREFIX, { message: "Format API key tidak valid." });

export const proxyQuerySchema = z
  .record(z.string(), z.string())
  .superRefine((value, ctx) => {
    if ("apikey" in value) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Parameter apikey dikelola gateway; jangan dikirim dari client.",
      });
    }
  });

/* ---------------- telegram webhook ---------------- */

export const telegramCallbackSchema = z.object({
  callback_query: z.object({
    id: z.string().min(1),
    // FIX: Longgarin regex-nya. Cukup pastiin dia diawali 'approve:' atau 'reject:'
    data: z.string().regex(/^(approve|reject):.+$/, "Format aksi tidak valid."),
    message: z
      .object({
        chat: z.object({ id: z.union([z.string(), z.number()]) }),
        message_id: z.number().int().positive(),
      })
      .optional(),
    from: z.object({ id: z.union([z.string(), z.number()]) }),
  }),
});

export type TelegramCallbackInput = z.infer<typeof telegramCallbackSchema>;

/* ---------------- history filters ---------------- */

export const historyFilterSchema = z.object({
  q: z.string().trim().max(80).optional().default(""),
  status: z.enum(["ALL", "PENDING", "PAID", "EXPIRED", "REJECTED"]).default("ALL"),
  page: z.coerce.number().int().min(1).default(1),
});

export type HistoryFilterInput = z.infer<typeof historyFilterSchema>;

/* ---------------- proof file constraints (server check) ---------------- */

export const PROOF_LIMITS = {
  maxBytes: PROOF_MAX_BYTES,
  allowedMimes: ["image/jpeg", "image/png", "image/webp"] as const,
};

export const regenerateKeySchema = z.object({});
