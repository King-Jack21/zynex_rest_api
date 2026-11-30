import { apiKeyHeaderSchema, proxyQuerySchema } from "@/lib/validators";
import { callUpstream } from "@/lib/neoxr";
import {
  adjustQuota,
  bumpUsedRequests,
  consumeRateLimit,
  emailByApiKey,
  getProfile,
  pushRequestLog,
} from "@/lib/redis";
import { isOwnerEmail } from "@/lib/auth";
import { RATE_LIMITS } from "@/config/constants";
import type { RequestLogEntry } from "@/types";

interface ProxyRouteContext {
  params: { path?: string[] };
}

/**
 * Gateway proxy publik:
 * GET /api/v1/[...path]?params  dengan header x-api-key.
 * Validasi key -> cek kuota -> teruskan ke Neoxr dengan master key ->
 * potong 1 kuota hanya saat upstream sukses -> catat log.
 */
export async function GET(request: Request, { params }: ProxyRouteContext) {
  try {
    const apiKey = request.headers.get("x-api-key") ?? "";
    const keyResult = apiKeyHeaderSchema.safeParse(apiKey);
    if (!keyResult.success) {
      return Response.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "Header x-api-key wajib diisi dengan format yang benar." } },
        { status: 401 },
      );
    }

    const email = await emailByApiKey(keyResult.data);
    if (!email) {
      return Response.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "API key tidak terdaftar di gateway." } },
        { status: 401 },
      );
    }

    const profile = await getProfile(email);
    if (!profile) {
      return Response.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "Profil pengguna tidak ditemukan." } },
        { status: 401 },
      );
    }

    const owner = isOwnerEmail(email);
    if (!owner && profile.limit <= 0) {
      return Response.json(
        { success: false, error: { code: "LIMIT_EXHAUSTED", message: "Limit habis. Silakan beli paket terlebih dahulu." } },
        { status: 403 },
      );
    }

    const url = new URL(request.url);
    const query = Object.fromEntries(url.searchParams.entries());
    const queryResult = proxyQuerySchema.safeParse(query);
    if (!queryResult.success) {
      return Response.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: "Parameter query tidak valid." } },
        { status: 400 },
      );
    }

    const relPath = (params.path ?? []).map((segment) => decodeURIComponent(segment)).join("/");
    if (!relPath) {
      return Response.json(
        { success: false, error: { code: "NOT_FOUND", message: "Path endpoint kosong. Gunakan /api/v1/<endpoint>." } },
        { status: 404 },
      );
    }

    const identity = request.headers.get("x-forwarded-for") ?? email;
    const rate = await consumeRateLimit(
      RATE_LIMITS.proxy.label,
      RATE_LIMITS.proxy.max,
      RATE_LIMITS.proxy.windowSec,
      identity,
    );
    if (!rate.allowed) {
      return Response.json(
        { success: false, error: { code: "RATE_LIMITED", message: "Terlalu banyak request. Perlambat kecepatan bot." } },
        { status: 429 },
      );
    }

    const result = await callUpstream(relPath, queryResult.data);

    const logEntry: RequestLogEntry = {
      email,
      apiKey: keyResult.data,
      relPath,
      method: "GET",
      upstreamStatus: result.upstreamStatus,
      deducted: false,
      at: Date.now(),
      durationMs: result.latencyMs,
      clientIp: identity,
    };

    if (!result.ok) {
      await pushRequestLog(logEntry);
      const status = result.upstreamStatus === 404 ? 404 : result.upstreamStatus === 504 ? 504 : 502;
      return Response.json(
        {
          success: false,
          error: {
            code: result.upstreamStatus === 404 ? "UPSTREAM_NOT_FOUND" : "UPSTREAM_ERROR",
            message: "Upstream Neoxr mengembalikan respons gagal. Kuota tidak dipotong.",
          },
          data: result.payload,
        },
        { status },
      );
    }

    let remaining: number | null = null;
    if (!owner) {
      await adjustQuota(email, -1);
      await bumpUsedRequests(email, 1);
      const refreshed = await getProfile(email);
      remaining = refreshed?.limit ?? 0;
      logEntry.deducted = true;
    }
    await pushRequestLog(logEntry);

    return Response.json(result.payload, {
      status: 200,
      headers: {
        "X-Zynex-Deducted": logEntry.deducted ? "1" : "0",
        ...(remaining !== null ? { "X-Zynex-Remaining": String(remaining) } : {}),
      },
    });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "AbortError";
    return Response.json(
      {
        success: false,
        error: {
          code: timedOut ? "GATEWAY_TIMEOUT" : "INTERNAL_ERROR",
          message: timedOut
            ? "Upstream melebihi batas waktu 10 detik."
            : "Terjadi kesalahan internal pada gateway.",
        },
      },
      { status: timedOut ? 504 : 500 },
    );
  }
}

function methodNotAllowed() {
  return Response.json(
    { success: false, error: { code: "METHOD_NOT_ALLOWED", message: "Gateway hanya mendukung GET." } },
    { status: 405, headers: { Allow: "GET" } },
  );
}

export async function POST() {
  return methodNotAllowed();
}
export async function PUT() {
  return methodNotAllowed();
}
export async function DELETE() {
  return methodNotAllowed();
                                  }
  
