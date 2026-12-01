// components/dashboard/history-table.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ExternalLink, ReceiptText, Search, Image as ImageIcon, Check, X, Loader2 } from "lucide-react";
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
  
  // State buat verifikasi & lihat bukti
  const [proofTarget, setProofTarget] = useState<Transaction | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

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

  // Fungsi buat nembak API verifikasi
  async function handleVerify(id: string, action: "approve" | "reject") {
    if (!confirm(`Yakin mau ${action === "approve" ? "menyetujui" : "menolak"} transaksi ini?`)) return;
    
    setProcessingId(id);
    try {
      const res = await fetch("/api/payment/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactionId: id, action }),
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || "Gagal memproses");
      
      // Refresh halaman biar data keupdate
      window.location.reload();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <div className="space-y-4">
      {/* Filter Bar Neo-Brutalist */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            type="search"
            placeholder="Cari paket, ID, atau email…"
            aria-label="Cari transaksi"
            className="w-full border-2 border-ink bg-white py-2 pl-9 pr-3 text-sm font-medium shadow-neo-sm focus:outline-none focus:ring-2 focus:ring-brand"
          />
        </div>
        <select
          aria-label="Filter status"
          value={status}
          onChange={(event) => setStatus(event.target.value as StatusFilter)}
          className="border-2 border-ink bg-white px-3 py-2 text-sm font-bold shadow-neo-sm focus:outline-none focus:ring-2 focus:ring-brand md:w-52"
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
            onClick={() => setShowAllUsers((value) => !value)}
            className="inline-flex items-center gap-2 border-2 border-ink bg-accent-yellow px-3 py-2 text-sm font-bold shadow-neo-sm hover:bg-white transition-colors"
          >
            <span className={`flex h-5 w-8 items-center border-2 border-ink p-0.5 transition-colors ${showAllUsers ? "bg-brand" : "bg-white"}`}>
              <span className={`block h-3 w-3 border border-ink bg-white transition-transform ${showAllUsers ? "translate-x-3" : ""}`} />
            </span>
            Semua user
          </button>
        )}
      </div>

      {/* Tabel Neo-Brutalist */}
      <div className="border-2 border-ink bg-white shadow-neo">
        {rows.length === 0 ? (
          <div className="flex flex-col items-center px-4 py-16 text-center">
            <ReceiptText className="h-10 w-10 text-muted" strokeWidth={1.5} />
            <p className="mt-3 font-heading text-lg font-bold">Belum ada transaksi</p>
            <p className="mt-1 max-w-xs text-sm text-muted">
              Pilih paket di halaman harga dan unggah bukti QRIS untuk memulai.
            </p>
            <Link href="/pricing" className="btn-neo mt-4 bg-brand px-4 py-2 text-sm text-white">
              Lihat paket harga
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-sm">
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
                  <tr key={tx.id} className="border-b-2 border-ink last:border-0 hover:bg-canvas">
                    <td className="px-3 py-3 font-mono text-xs font-bold">{tx.id.slice(0, 18)}…</td>
                    <td className="px-3 py-3">
                      <span className="font-bold">{tx.packageName}</span>
                      <span className="block text-xs text-muted">{tx.requests.toLocaleString("id-ID")} req</span>
                    </td>
                    {isOwner && <td className="px-3 py-3 text-xs font-medium text-muted">{tx.email}</td>}
                    <td className="px-3 py-3 font-mono text-xs font-bold">{formatIDR(tx.price)}</td>
                    <td className="px-3 py-3 text-xs font-medium text-muted">{formatDateTime(tx.createdAt)}</td>
                    <td className="px-3 py-3">
                      <Badge tone={badgeTone[tx.status]} dot>
                        {TX_META[tx.status].label}
                      </Badge>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        {/* Tombol Lihat Bukti (Kalo Ada) */}
                        {tx.proofRef && (
                          <button
                            type="button"
                            onClick={() => setProofTarget(tx)}
                            className="border-2 border-ink bg-white p-1.5 shadow-neo-sm hover:bg-accent-yellow"
                            title="Lihat Bukti"
                          >
                            <ImageIcon className="h-4 w-4" />
                          </button>
                        )}

                        {/* Tombol Owner (Khusus PENDING) */}
                        {isOwner && tx.status === "PENDING" && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleVerify(tx.id, "approve")}
                              disabled={processingId === tx.id}
                              className="inline-flex items-center gap-1 border-2 border-ink bg-success px-2 py-1 text-xs font-bold text-white shadow-neo-sm hover:-translate-y-0.5 hover:shadow-neo disabled:opacity-50"
                            >
                              {processingId === tx.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                              ACC
                            </button>
                            <button
                              type="button"
                              onClick={() => handleVerify(tx.id, "reject")}
                              disabled={processingId === tx.id}
                              className="inline-flex items-center gap-1 border-2 border-ink bg-danger px-2 py-1 text-xs font-bold text-white shadow-neo-sm hover:-translate-y-0.5 hover:shadow-neo disabled:opacity-50"
                            >
                              {processingId === tx.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <X className="h-3 w-3" />}
                              REJECT
                            </button>
                          </>
                        )}

                        {/* Tombol Klaim (Kalo EXPIRED) */}
                        {!isOwner && tx.status === "EXPIRED" && (
                          <button
                            type="button"
                            onClick={() => setClaimTarget(tx)}
                            className="text-xs font-bold text-brand hover:underline"
                          >
                            Klaim
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {filtered.length > 0 && (
          <div className="flex items-center justify-between border-t-2 border-ink bg-canvas px-4 py-3 text-xs font-bold">
            <span>
              Menampilkan {rows.length} dari {filtered.length} transaksi
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((value) => value - 1)}
                className="inline-flex items-center gap-1 border-2 border-ink bg-white px-2.5 py-1.5 shadow-neo-sm disabled:opacity-40"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Prev
              </button>
              <span className="font-mono text-sm border-2 border-ink bg-white px-2 py-0.5">
                {page}/{totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((value) => value + 1)}
                className="inline-flex items-center gap-1 border-2 border-ink bg-white px-2.5 py-1.5 shadow-neo-sm disabled:opacity-40"
              >
                Next <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal Lihat Bukti */}
      <Modal
        open={proofTarget !== null}
        onClose={() => setProofTarget(null)}
        title="Bukti Pembayaran"
        description={proofTarget ? `Transaksi: ${proofTarget.id}` : undefined}
      >
        <div className="border-2 border-ink bg-canvas p-2 shadow-neo-sm">
          {proofTarget?.proofRef ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`/api/payment/proof/${proofTarget.id}`}
              alt="Bukti Pembayaran"
              className="max-h-[60vh] w-full object-contain"
            />
          ) : (
            <p className="py-10 text-center font-bold text-muted">Tidak ada bukti yang diunggah.</p>
          )}
        </div>
      </Modal>

      {/* Modal Klaim Kedaluwarsa (Tidak Diubah) */}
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
        <dl className="mt-4 space-y-2 border-2 border-ink bg-canvas p-3 font-mono text-xs shadow-neo-sm">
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
          className="btn-neo mt-5 flex w-full items-center justify-center gap-2 bg-brand px-4 py-2.5 text-sm text-white shadow-neo-sm"
        >
          Hubungi Support via Telegram
          <ExternalLink className="h-4 w-4" aria-hidden />
        </a>
      </Modal>
    </div>
  );
                }
