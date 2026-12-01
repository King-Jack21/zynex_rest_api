// components/api-docs/docs-shell.tsx
"use client";

import { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { BookOpen, Search, X, Folder, ArrowLeft } from "lucide-react";
import { searchEndpoints } from "@/config/endpoints";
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
  const [activeFolder, setActiveFolder] = useState<string | null>(null);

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

  // Kalo lagi nyari, matiin folder aktif biar hasil search langsung keliatan
  useEffect(() => {
    if (query.length > 0) setActiveFolder(null);
  }, [query]);

  // Endpoint yang bakal ditampilin di atas
  const activeEndpoints = useMemo(() => {
    if (activeFolder) {
      const folder = groupedEndpoints.find((f) => f.slug === activeFolder);
      return folder ? folder.items : [];
    }
    if (query.length > 0) {
      return groupedEndpoints.flatMap((f) => f.items);
    }
    return [];
  }, [activeFolder, groupedEndpoints, query]);

  const activeFolderName = useMemo(() => {
    return groupedEndpoints.find((f) => f.slug === activeFolder)?.label;
  }, [activeFolder, groupedEndpoints]);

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

      {/* PANEL ATAS: Tempat Endpoint Muncul */}
      <div
        className={cn(
          "grid transition-all duration-300 ease-in-out",
          (activeFolder || query.length > 0)
            ? "grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="overflow-hidden">
          <div className="border-2 border-ink bg-canvas p-4 shadow-neo mb-2">
            <div className="flex items-center justify-between border-b-2 border-ink pb-3 mb-4">
              <h2 className="font-display text-lg font-black uppercase md:text-xl">
                {activeFolder
                  ? `Folder: ${activeFolderName}`
                  : "Hasil Pencarian"}
              </h2>
              {activeFolder && (
                <button
                  onClick={() => setActiveFolder(null)}
                  className="btn-neo flex items-center gap-1 bg-white px-3 py-1.5 text-xs shadow-neo-sm"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Kembali
                </button>
              )}
            </div>

            {activeEndpoints.length === 0 ? (
              <div className="flex flex-col items-center py-10 text-center">
                <BookOpen className="h-8 w-8 text-muted" />
                <p className="mt-2 text-sm font-bold">Tidak ada endpoint.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {activeEndpoints.map((endpoint) => (
                  <EndpointCard key={endpoint.id} endpoint={endpoint} apiKey={apiKey} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* PANEL BAWAH: Grid Folder Persegi (Maksimal 2 Kolom) */}
      {query.length === 0 && (
        <div className="grid grid-cols-2 gap-4 md:gap-6">
          {groupedEndpoints.map((group) => {
            const isActive = activeFolder === group.slug;
            return (
              <button
                key={group.slug}
                onClick={() => setActiveFolder(isActive ? null : group.slug)}
                className={cn(
                  "group flex flex-col items-center justify-center gap-2 border-2 border-ink p-4 text-center transition-all duration-150 aspect-square shadow-neo hover:-translate-y-1 hover:shadow-neo-lg",
                  isActive ? "bg-accent-yellow" : "bg-white hover:bg-accent-yellow"
                )}
              >
                <Folder
                  className={cn(
                    "h-10 w-10 transition-transform duration-300 group-hover:scale-110",
                    isActive ? "text-ink" : "text-muted group-hover:text-ink"
                  )}
                />
                <h3 className="font-heading text-xs font-black uppercase leading-tight tracking-wider text-ink md:text-sm">
                  {group.label}
                </h3>
                <span className="border-2 border-ink bg-white px-2 py-0.5 font-mono text-[10px] font-bold shadow-neo-sm group-hover:bg-accent-purple group-hover:text-white transition-colors">
                  {group.items.length} API
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Kalo kosong sama sekali */}
      {groupedEndpoints.length === 0 && query.length > 0 && (
         <div className="flex flex-col items-center border-2 border-ink bg-white px-4 py-16 text-center shadow-neo">
          <BookOpen className="h-10 w-10 text-muted" strokeWidth={1.5} />
          <p className="mt-4 font-heading text-lg font-bold">Tidak ada endpoint yang cocok</p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="btn-neo mt-6 bg-brand px-4 py-2 text-white shadow-neo"
          >
            Reset Pencarian
          </button>
        </div>
      )}
    </div>
  );
}
