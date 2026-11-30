"use client";

import { Check } from "lucide-react";
import type { Package } from "@/types";
import { formatDuration, formatRequests } from "@/config/pricing";
import { cn, formatIDR } from "@/lib/utils";

interface PricingCardProps {
  pkg: Package;
  onSelect: (pkg: Package) => void;
}

export function PricingCard({ pkg, onSelect }: PricingCardProps) {
  return (
    <article
      className={cn(
        "card-neo relative p-6 transition-transform duration-200 hover:-translate-y-1 md:p-8",
        pkg.featured && "rotate-[-2deg] scale-[1.02] bg-accent-yellow md:scale-105",
      )}
    >
      {pkg.featured && (
        <span className="badge-neo absolute -top-3 left-6 rotate-2 bg-white">Paling populer</span>
      )}
      <h3 className="font-display text-2xl font-black uppercase tracking-tight">{pkg.name}</h3>
      {pkg.tagline && <p className="mt-1 text-xs font-medium text-ink/70">{pkg.tagline}</p>}
      <p className="mt-5 font-display text-4xl font-black tracking-tight">{formatIDR(pkg.price)}</p>
      <p className="mt-1 font-mono text-xs text-muted">/ aktif {formatDuration(pkg.durationDays)}</p>

      <div className="my-6 border-t-2 border-dashed border-ink/40" />

      <ul className="space-y-2.5 text-sm">
        <li className="flex items-start gap-2.5">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" strokeWidth={3} aria-hidden />
          <span><strong>{formatRequests(pkg.requests)}</strong> request berhasil</span>
        </li>
        <li className="flex items-start gap-2.5">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" strokeWidth={3} aria-hidden />
          <span>Masa aktif {formatDuration(pkg.durationDays)}</span>
        </li>
        <li className="flex items-start gap-2.5">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" strokeWidth={3} aria-hidden />
          <span>Kuota bertambah saat transaksi disetujui</span>
        </li>
        <li className="flex items-start gap-2.5">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" strokeWidth={3} aria-hidden />
          <span>Bersih untuk semua kategori endpoint</span>
        </li>
      </ul>

      <button
        type="button"
        onClick={() => onSelect(pkg)}
        className={cn(
          "btn-neo mt-8 w-full py-3",
          pkg.featured ? "bg-ink text-white" : "bg-white",
        )}
      >
        Beli Paket Ini
      </button>
    </article>
  );
}
