"use client";

import { useState } from "react";
import { Check, Copy, Eye, EyeOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tooltip } from "@/components/ui/tooltip";
import { cn, maskApiKey } from "@/lib/utils";

interface ApiKeyPanelProps {
  apiKey: string;
  role: "owner" | "user";
}

export function ApiKeyPanel({ apiKey, role }: ApiKeyPanelProps) {
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);

  async function copyKey() {
    try {
      await navigator.clipboard.writeText(apiKey);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="border border-line bg-white p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">API Key aktif</p>
        {role === "owner" && <Badge tone="purple">Owner · tanpa batas lokal</Badge>}
      </div>
      <div className="mt-3 flex items-center gap-2">
        <code className="min-w-0 flex-1 truncate rounded-sm bg-canvas px-3 py-2 font-mono text-sm text-ink">
          {visible ? apiKey : maskApiKey(apiKey)}
        </code>
        <Tooltip label={visible ? "Sembunyikan" : "Tampilkan"}>
          <button
            type="button"
            onClick={() => setVisible((value) => !value)}
            className="rounded-md border border-line p-2 text-muted hover:border-brand hover:text-brand"
            aria-label={visible ? "Sembunyikan API key" : "Tampilkan API key"}
          >
            {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </Tooltip>
        <Tooltip label="Salin">
          <button
            type="button"
            onClick={copyKey}
            className={cn(
              "rounded-md border p-2 text-muted hover:border-brand hover:text-brand",
              copied && "border-success text-success",
            )}
            aria-label="Salin API key"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          </button>
        </Tooltip>
      </div>
      <p className="mt-2 text-xs text-muted">
        Kirim melalui header <code className="font-mono text-brand">x-api-key</code> pada setiap request gateway.
      </p>
    </div>
  );
}
