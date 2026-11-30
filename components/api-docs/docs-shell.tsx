// components/api-docs/docs-shell.tsx
"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BookOpen, Search, X, Folder, FolderOpen } from "lucide-react";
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
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [openFolders, setOpenFolders] = useState<Record<string, boolean>>({});

  // Kelompokin endpoint berdasarkan kategori
  const groupedEndpoints = useMemo(() => {
    let list = searchEndpoints(query);
    
    const groups: Record<string, { label: string; slug: string; items: ApiEndpoint[] }> = {};
    
    for (const ep of list) {
      if (!groups[ep.categorySlug]) {
        groups[ep.categorySlug] = {
          label: ep.category,
          slug: ep.categorySlug,
          items: [],
        };
      }
      groups[ep.categorySlug].items.push(ep);
    }
    
    return Object.values(groups);
  }, [query]);

  const toggleFolder = (slug: string) => {
    setOpenFolders((prev) => ({
      ...prev,
      [slug]: !prev[slug],
    }));
  };

  // Kalo ada query search, paksa semua folder kebuka
  const isSearching = query.length > 0;

  return (
    <div className="space-y-6">
      {/* Search Bar Neo-Brutalist */}
      <div className="border-2 border-ink bg-accent-yellow p-4 shadow-neo">
        <label className="mb-2 block font-heading text-xs font-bold uppercase tracking-wider text-ink">
          Cari Endpoint
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            type="search"
            placeholder="Cari nama atau path endpoint…"
            aria-label="Cari endpoint"
            className="w-full rounded-none border-2 border-ink bg-white py-3 pl-10 pr-10 text-sm font-medium placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Bersihkan pencarian"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink hover:text-danger"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {groupedEndpoints.length === 0 ? (
        <div className="flex flex-col items-center border-2 border-ink bg-white px-4 py-16 text-center shadow-neo">
          <BookOpen className="h-10 w-10 text-muted" strokeWidth={1.5} />
          <p className="mt-4 font-heading text-lg font-bold">Tidak ada endpoint yang cocok</p>
          <p className="mt-1 max-w-xs text-sm text-muted">Coba kata kunci lain.</p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="btn-neo mt-6 bg-brand px-4 py-2 text-white shadow-neo"
          >
            Reset Pencarian
          </button>
        </div>
      ) : (
        /* DISINI PERUBAHANNYA: grid-cols-1 di HP, grid-cols-2 di desktop */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 items-start">
          {groupedEndpoints.map((group) => {
            const isOpen = isSearching || openFolders[group.slug];
            return (
              <div key={group.slug} className="border-2 border-ink bg-white shadow-neo overflow-hidden flex flex-col">
                {/* Tombol Folder Header */}
                <button
                  type="button"
                  onClick={() => toggleFolder(group.slug)}
                  className={cn(
                    "flex w-full items-center justify-between border-b-2 border-ink px-4 py-4 text-left transition-colors",
                    isOpen ? "bg-accent-yellow" : "bg-canvas hover:bg-accent-yellow"
                  )}
                >
                  <div className="flex items-center gap-3">
                    {isOpen ? (
                      <FolderOpen className="h-6 w-6 text-ink" />
                    ) : (
                      <Folder className="h-6 w-6 text-ink" />
                    )}
                    <h2 className="font-heading text-base font-black tracking-wide text-ink uppercase">
                      {group.label}
                    </h2>
                    <span className="border-2 border-ink bg-white px-2 py-0.5 font-mono text-xs font-bold text-ink">
                      {group.items.length}
                    </span>
                  </div>
                  <div className={cn("border-2 border-ink bg-white p-1 shadow-neo-sm transition-transform", isOpen && "rotate-180")}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m6 9 6 6 6-6"/>
                    </svg>
                  </div>
                </button>

                {/* List Endpoint di dalam Folder */}
                {isOpen && (
                  <div className="p-4 space-y-4 bg-white flex-1">
                    {group.items.map((endpoint) => (
                      <EndpointCard key={endpoint.id} endpoint={endpoint} apiKey={apiKey} />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
      }
