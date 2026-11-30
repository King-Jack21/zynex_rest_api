"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BookOpen, Search, X } from "lucide-react";
import { endpointCategories, searchEndpoints } from "@/config/endpoints";
import type { ApiEndpoint } from "@/types";
import { EndpointCard } from "./endpoint-card";
import { cn } from "@/lib/utils";

interface DocsShellProps {
  endpoints: ApiEndpoint[];
  apiKey: string;
}

export function DocsShell({ endpoints, apiKey }: DocsShellProps) {
  const params = useSearchParams();
  const [activeCat, setActiveCat] = useState("all");
  const [query, setQuery] = useState(params.get("q") ?? "");

  const filtered = useMemo(() => {
    let list = searchEndpoints(query);
    if (activeCat !== "all") list = list.filter((item) => item.categorySlug === activeCat);
    return list;
  }, [query, activeCat]);

  const navItemClass = (active: boolean) =>
    cn(
      "flex w-full items-center gap-2 rounded-md border-l-[3px] px-3 py-2 text-left text-sm",
      active ? "border-brand bg-brand-soft font-medium text-brand" : "border-transparent text-muted hover:bg-canvas",
    );

  return (
    <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <div className="sticky top-20 border border-line bg-white">
          <p className="border-b border-line px-3 py-2.5 text-xs font-bold uppercase tracking-wide text-muted">
            Kategori
          </p>
          <ul className="p-1.5">
            <li>
              <button type="button" onClick={() => setActiveCat("all")} className={navItemClass(activeCat === "all")}>
                Semua Endpoint
                <span className="ml-auto font-mono text-xs text-muted">{endpoints.length}</span>
              </button>
            </li>
            {endpointCategories.map((category) => (
              <li key={category.slug}>
                <button type="button" onClick={() => setActiveCat(category.slug)} className={navItemClass(activeCat === category.slug)}>
                  {category.label}
                  <span className="ml-auto font-mono text-xs text-muted">{category.count}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              type="search"
              placeholder="Cari nama atau path endpoint…"
              aria-label="Cari endpoint"
              className="input-dark pl-8"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Bersihkan pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <select
            aria-label="Filter kategori"
            value={activeCat}
            onChange={(event) => setActiveCat(event.target.value)}
            className="input-dark sm:w-56 lg:hidden"
          >
            <option value="all">Semua Kategori</option>
            {endpointCategories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.label} ({category.count})
              </option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center border border-dashed border-line bg-white px-4 py-16 text-center">
            <BookOpen className="h-8 w-8 text-muted" strokeWidth={1.5} />
            <p className="mt-3 text-sm font-medium">Tidak ada endpoint yang cocok</p>
            <p className="mt-1 max-w-xs text-xs text-muted">Coba kata kunci lain atau reset filter kategori.</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveCat("all");
              }}
              className="mt-4 text-xs font-medium text-brand hover:underline"
            >
              Reset filter
            </button>
          </div>
        ) : (
          filtered.map((endpoint) => <EndpointCard key={endpoint.id} endpoint={endpoint} apiKey={apiKey} />)
        )}
      </div>
    </div>
  );
}
