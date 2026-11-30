"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ExternalLink, ReceiptText, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { PAGE_SIZE, SUPPORT_TELEGRAM_URL, TX_META } from "@/config/constants";
import { formatDateTime, formatIDR } from "@/lib/utils";
import type { Transaction, TransactionStatus } from "@/types";

const STATUS_OPTIONS = ["ALL", "PENDING", "PAID", "EXPIRED", "REJECTED"] as const;
type StatusFilter = (typeof STATUS_OPTIONS)[number];

const badgeTone: Record<TransactionStatus, "yellow" | "green" | "neutral" | "red"> = {
  PENDING: "yellow",
  PAID: "green",
  EXPIRED: "neutral",
  REJECTED: "red",
};

interface HistoryTableProps {
  transactions: Transaction[];
  isOwner: boolean;
  userEmail: string;
}

export function HistoryTable({ transactions, isOwner, userEmail }: HistoryTableProps) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [page, setPage] = useState(1);
  const [showAllUsers, setShowAllUsers] = useState(isOwner);
  const [claimTarget, setClaimTarget] = useState<Transaction | null>(null);

  useEffect(() => {
    setPage(1);
  }, [query, status, showAllUsers]);

  const filtered = useMemo(
    () =>
      transactions.filter((tx) => {
        const withinScope = isOwner && showAllUsers ? true : tx.email === userEmail;
        if (!withinScope) return false;
        const needle = query.trim().toLowerCase();
        const matchQuery =
          !needle ||
          tx.packageName.toLowerCase().includes(needle) ||
          tx.id.toLowerCase().includes(needle) ||
          tx.email.toLowerCase().includes(needle);
        const matchStatus = status === "ALL" || tx.status === status;
        return matchQuery && matchStatus;
      }),
    [transactions, query, status, isOwner, showAllUsers, userEmail],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            type="search"
            placeholder="Cari paket, ID, atau email…"
            aria-label="Cari transaksi"
            className="input-dark pl-8"
          />
        </div>
        <select
          aria-label="Filter status"
          value={status}
          onChange={(event) => setStatus(event.target.value as StatusFilter)}
          className="input-dark md:w-52"
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option === "ALL" ? "Semua status" : TX_META[option].label}
            </option>
          ))}
        </select>
        {isOwner && (
          <button
            type="button"
            role="switch"
            aria-checked={showAllUsers}
            onClick={() => setShowAllUsers((value) => !value)}
            className="inline-flex items-center gap-2 rounded-md border border-line bg-white px-3 py-2 text-sm font-medium"
          >
            <span
              className={`h-4 w-7 rounded-full p-0.5 transition-colors ${showAllUsers ? "bg-brand" : "bg-line"}`}
            >
              <span
                className={`block h-3 w-3 rounded-full bg-white transition-transform ${showAllUsers ? "translate-x-3" : ""}`}
              />
            </span>
            Tampilkan semua user
          </button>
        )}
      </div>

      <div className="border border-line bg-white">
        {rows.length === 0 ? (
          <div className="flex flex-col items-center px-4 py-16 text-center">
            <ReceiptText className="h-8 w-8 text-muted" strokeWidth={1.5} />
            <p className="mt-3 text-sm font-medium">Belum ada transaksi</p>
            <p className="mt-1 max-w-xs text-xs text-muted">
              Pilih paket di halaman harga dan unggah bukti QRIS untuk memulai.
            </p>
            <Link href="/pricing" className="mt-4 text-xs font-medium text-brand hover:underline">
              Lihat paket harga
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr>
                  <th className="th-cell">ID</th>
                  <th className="th-cell">Paket</th>
                  {isOwner && <th className="th-cell">User</th>}
                  <th className="th-cell">Total</th>
                  <th className="th-cell">Waktu</th>
                  <th className="th-cell">Status</th>
                  <th className="th-cell">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((tx) => (
                  <tr key={tx.id} className="hover:bg-canvas">
                    <td className="td-cell font-mono text-xs">{tx.id.slice(0, 18)}…</td>
                    <td className="td-cell">
                      <span className="font-medium">{tx.packageName}</span>
                      <span className="block text-xs text-muted">{tx.requests.toLocaleString("id-ID")} request</span>
                    </td>
                    {isOwner && <td className="td-cell text-xs text-muted">{tx.email}</td>}
                    <td className="td-cell font-mono text-xs">{formatIDR(tx.price)}</td>
                    <td className="td-cell text-xs text-muted">{formatDateTime(tx.createdAt)}</td>
                    <td className="td-cell">
                      <Badge tone={badgeTone[tx.status]} dot>
                        {TX_META[tx.status].label}
                      </Badge>
                    </td>
                    <td className="td-cell">
                      {tx.status === "EXPIRED" ? (
                        <button
                          type="button"
                          onClick={() => setClaimTarget(tx)}
                          className="text-xs font-medium text-brand hover:underline"
                        >
                          Klaim
                        </button>
                      ) : (
                        <span className="text-xs text-muted">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {filtered.length > 0 && (
          <div className="flex items-center justify-between border-t border-line px-4 py-3 text-xs text-muted">
            <span>
              Menampilkan {rows.length} dari {filtered.length} transaksi
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((value) => value - 1)}
                className="inline-flex items-center gap-1 rounded-md border border-line px-2.5 py-1.5 disabled:opacity-40"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Prev
              </button>
              <span className="font-mono">
                {page}/{totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((value) => value + 1)}
                className="inline-flex items-center gap-1 rounded-md border border-line px-2.5 py-1.5 disabled:opacity-40"
              >
                Next <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      <Modal
        open={claimTarget !== null}
        onClose={() => setClaimTarget(null)}
        title="Klaim Transaksi Kedaluwarsa"
        description={claimTarget ? `${claimTarget.packageName} · ${formatIDR(claimTarget.price)}` : undefined}
      >
        <p className="text-sm leading-relaxed text-muted">
          Transaksi yang tidak disetujui owner dalam 24 jam otomatis berstatus kedaluwarsa. Jika kamu sudah
          membayar tetapi belum terkonfirmasi, hubungi support melalui Telegram untuk diverifikasi manual.
        </p>
        <dl className="mt-4 space-y-2 border border-line bg-canvas p-3 font-mono text-xs">
          <div className="flex justify-between">
            <span className="text-muted">ID</span>
            <span>{claimTarget?.id}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Kedaluwarsa</span>
            <span>{claimTarget ? formatDateTime(claimTarget.expiresAt) : "—"}</span>
          </div>
        </dl>
        <a
          href={SUPPORT_TELEGRAM_URL}
          target="_blank"
          rel="noreferrer"
          className="btn-neo mt-5 w-full bg-brand px-4 py-2.5 text-sm text-white"
        >
          Hubungi Support via Telegram
          <ExternalLink className="h-4 w-4" aria-hidden />
        </a>
      </Modal>
    </div>
  );
}
