"use client";

import { useState } from "react";
import { Check, ChevronDown, Copy, Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
    <article className="border border-line bg-white">
      <div className="flex flex-wrap items-center gap-3 px-4 py-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-semibold">{endpoint.name}</h3>
            <Badge tone="blue">GET</Badge>
            {endpoint.premium && <Badge tone="purple">Premium</Badge>}
          </div>
          <p className="mt-0.5 text-xs text-muted">{endpoint.category}</p>
        </div>
        <button
          type="button"
          onClick={copyPath}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-brand"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Tersalin" : "Salin path"}
        </button>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="inline-flex items-center gap-1 rounded-sm bg-brand-soft px-2.5 py-1.5 text-xs font-medium text-brand"
        >
          Try It
          <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
        </button>
      </div>

      <div className="break-all border-t border-line px-4 py-2.5 font-mono text-xs text-brand">
        GET {endpoint.fullPath}
      </div>

      {open && (
        <div className="space-y-4 border-t border-line px-4 py-4">
          {endpoint.params.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {endpoint.params.map((param) => (
                <label key={param} className="block">
                  <span className="mb-1 block font-mono text-xs font-medium text-muted">{param}</span>
                  <input
                    value={values[param] ?? ""}
                    onChange={(event) => setValues((prev) => ({ ...prev, [param]: event.target.value }))}
                    placeholder={`isi ${param}`}
                    className="input-dark font-mono text-xs"
                  />
                </label>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted">Endpoint ini tidak memerlukan parameter query wajib.</p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={run}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-sm bg-brand px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
            >
              {loading ? (
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden />
              ) : (
                <Play className="h-3.5 w-3.5" aria-hidden />
              )}
              {loading ? "Menjalankan…" : "Jalankan"}
            </button>
            <div className="flex gap-1">
              {TABS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTab(item)}
                  className={cn(
                    "rounded-sm px-2.5 py-1 font-mono text-xs",
                    tab === item ? "bg-brand-soft text-brand" : "text-muted hover:bg-canvas",
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <pre className="overflow-x-auto rounded-sm bg-ink p-3 font-mono text-[11px] leading-relaxed text-emerald-300">
            {buildSnippet(tab, absoluteUrl, apiKey)}
          </pre>

          {error && (
            <p role="alert" className="text-xs font-medium text-danger">
              {error}
            </p>
          )}
          {result && (
            <div>
              <p className="mb-1 text-xs font-medium">HTTP {result.status}</p>
              <pre className="max-h-56 overflow-auto rounded-sm bg-canvas p-3 font-mono text-[11px] leading-relaxed">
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
