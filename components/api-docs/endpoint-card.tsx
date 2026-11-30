// components/api-docs/endpoint-card.tsx
"use client";

import { useState } from "react";
import { Check, ChevronDown, Copy, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ApiEndpoint } from "@/types";

const TABS = ["cURL", "JS", "Python"] as const;
type Tab = (typeof TABS)[number];

interface EndpointCardProps {
  endpoint: ApiEndpoint;
  apiKey: string;
}

export function EndpointCard({ endpoint, apiKey }: EndpointCardProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState<Tab>("cURL");
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ status: number; body: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const queryString = endpoint.params
    .map((param) => `${param}=${encodeURIComponent(values[param] || "contoh")}`)
    .join("&");
  const relativeUrl = `/api/v1/${endpoint.relPath}${queryString ? `?${queryString}` : ""}`;
  const absoluteUrl = typeof window === "undefined" ? relativeUrl : `${window.location.origin}${relativeUrl}`;

  async function copyPath() {
    try {
      await navigator.clipboard.writeText(relativeUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  async function run() {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await fetch(relativeUrl, { headers: { "x-api-key": apiKey } });
      const body = await response.text();
      setResult({ status: response.status, body: body.slice(0, 2000) });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Request gagal dijalankan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <article className="border-2 border-ink bg-white overflow-hidden">
      {/* Card Header */}
      <div className="flex flex-wrap items-center gap-3 px-4 py-3 bg-canvas border-b-2 border-ink">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate font-heading text-sm font-bold text-ink">{endpoint.name}</h3>
            <span className="inline-flex items-center border-2 border-ink bg-brand px-2 py-0.5 font-heading text-[10px] font-black text-white shadow-neo-sm">
              GET
            </span>
            {endpoint.premium && (
              <span className="inline-flex items-center border-2 border-ink bg-accent-purple px-2 py-0.5 font-heading text-[10px] font-black text-white shadow-neo-sm">
                PREMIUM
              </span>
            )}
          </div>
          <p className="mt-1 text-xs font-medium text-muted">{endpoint.category}</p>
        </div>
        
        <button
          type="button"
          onClick={copyPath}
          className="inline-flex items-center gap-1.5 border-2 border-ink bg-white px-2 py-1 text-xs font-bold text-ink shadow-neo-sm hover:bg-canvas"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Tersalin" : "Salin path"}
        </button>
        
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="btn-neo bg-accent-yellow px-3 py-1 text-xs shadow-neo-sm"
        >
          Try It
          <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
        </button>
      </div>

      {/* Path URL */}
      <div className="break-all bg-white px-4 py-2.5 font-mono text-xs text-brand border-b-2 border-ink border-dashed">
        GET {endpoint.fullPath}
      </div>

      {/* Try It Panel (Expanded) */}
      {open && (
        <div className="space-y-4 px-4 py-4 bg-canvas/50">
          {endpoint.params.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {endpoint.params.map((param) => (
                <label key={param} className="block">
                  <span className="mb-1 block font-mono text-xs font-bold text-ink uppercase">{param}</span>
                  <input
                    value={values[param] ?? ""}
                    onChange={(event) => setValues((prev) => ({ ...prev, [param]: event.target.value }))}
                    placeholder={`isi ${param}`}
                    className="input-dark font-mono text-xs shadow-neo-sm border-2 border-ink"
                  />
                </label>
              ))}
            </div>
          ) : (
            <p className="text-xs font-medium text-muted border-2 border-ink p-2 bg-white inline-block shadow-neo-sm">
              Endpoint ini tidak memerlukan parameter.
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={run}
              disabled={loading}
              className="btn-neo bg-ink px-4 py-2 text-xs text-white shadow-neo-sm"
            >
              {loading ? (
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden />
              ) : (
                <Play className="h-3.5 w-3.5" aria-hidden />
              )}
              {loading ? "Menjalankan…" : "Jalankan"}
            </button>
            
            <div className="flex gap-1 border-2 border-ink bg-white p-1 shadow-neo-sm">
              {TABS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTab(item)}
                  className={cn(
                    "px-2.5 py-1 font-mono text-xs font-bold transition-colors",
                    tab === item ? "bg-brand text-white" : "text-muted hover:bg-canvas",
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <pre className="overflow-x-auto border-2 border-ink bg-ink p-3 font-mono text-[11px] leading-relaxed text-emerald-300 shadow-neo-sm">
            {buildSnippet(tab, absoluteUrl, apiKey)}
          </pre>

          {error && (
            <p role="alert" className="border-2 border-ink bg-danger p-2 text-xs font-bold text-white shadow-neo-sm">
              {error}
            </p>
          )}
          
          {result && (
            <div>
              <p className="mb-1 font-heading text-xs font-bold text-ink">HTTP {result.status}</p>
              <pre className="max-h-56 overflow-auto border-2 border-ink bg-white p-3 font-mono text-[11px] leading-relaxed shadow-neo-sm">
                {result.body}
              </pre>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

function buildSnippet(tab: Tab, url: string, key: string): string {
  if (tab === "cURL") return `curl "${url}" \\\n  -H "x-api-key: ${key}"`;
  if (tab === "JS")
    return `const res = await fetch("${url}", {\n  headers: { "x-api-key": "${key}" },\n});\nconst data = await res.json();`;
  return `import requests\n\nresponse = requests.get(\n    "${url}",\n    headers={"x-api-key": "${key}"},\n)\nprint(response.json())`;
}
