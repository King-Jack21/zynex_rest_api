import { env } from "./env";
import { UPSTREAM_TIMEOUT_MS } from "@/config/constants";

export interface UpstreamCallResult {
  /** true ketika HTTP 2xx dan payload upstream menandakan status true. */
  ok: boolean;
  upstreamStatus: number;
  payload: unknown;
  latencyMs: number;
}

/**
 * Meneruskan GET ke upstream Neoxr dengan master key di-inject pada query
 * `apikey` (mekanisme resmi upstream). Key master tidak pernah sampai ke client.
 */
export async function callUpstream(relPath: string, query: Record<string, string>): Promise<UpstreamCallResult> {
  const base = env.NEOXR_BASE_URL.replace(/\/+$/, "");
  const url = new URL(`${base}/${relPath.replace(/^\/+/, "")}`);

  for (const [key, value] of Object.entries(query)) {
    if (key === "apikey") continue;
    if (value === undefined || value === "") continue;
    url.searchParams.set(key, value);
  }
  url.searchParams.set("apikey", env.NEOXR_API_KEY);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  const started = Date.now();

  try {
    const response = await fetch(url.toString(), {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: controller.signal,
    });

    const text = await response.text();
    let payload: unknown = text;
    try {
      payload = JSON.parse(text) as unknown;
    } catch {
      /* respons non-JSON dibiarkan sebagai teks mentah. */
    }

    const upstreamStatusOk =
      typeof payload === "object" && payload !== null && "status" in payload
        ? Boolean((payload as { status: unknown }).status)
        : response.ok;

    return {
      ok: response.ok && upstreamStatusOk,
      upstreamStatus: response.status,
      payload,
      latencyMs: Date.now() - started,
    };
  } finally {
    clearTimeout(timer);
  }
}
