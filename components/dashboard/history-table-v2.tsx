// components/dashboard/history-table-v2.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ReceiptText, Search, Check, X, Loader2, User, Calendar, Package, CreditCard, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { PAGE_SIZE, TX_META } from "@/config/constants";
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
  
  // State buat detail modal & verifikasi
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false); // State buat nangkep error gambar

  useEffect(() => {
    setPage(1);
  }, [query, status, showAllUsers]);

  // Reset error gambar tiap ganti transaksi
  useEffect(() => {
    setImgError(false);
  }, [selectedTx]);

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

  // Fungsi approve/reject via web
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
      
      window.location.reload();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Terjadi kesalahan");
      setProcessingId(null);
    }
  }

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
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

      {/* Tabel */}
      <div className="border-2 border-ink bg-white shadow-neo">
        {rows.length === 0 ? (
          <div className="flex flex-col items-center px-4 py-16 text-center">
            <ReceiptText className="h-10 w-10 text-muted" strokeWidth={1.5} />
            <p className="mt-3 font-heading text-lg font-bold">Belum ada transaksi</p>
            <Link href="/pricing" className="btn-neo mt-4 bg-brand px-4 py-2 text-sm text-white">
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
                </tr>
              </thead>
              <tbody>
                {rows.map((tx) => (
                  <tr 
                    key={tx.id} 
                    onClick={() => setSelectedTx(tx)}
                    className="cursor-pointer border-b-2 border-ink last:border-0 hover:bg-accent-yellow/20 transition-colors"
                  >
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {filtered.length > 0 && (
          <div className="flex items-center justify-between border-t-2 border-ink bg-canvas px-4 py-3 text-xs font-bold">
            <span>Menampilkan {rows.length} dari {filtered.length} transaksi</span>
            <div className="flex items-center gap-2">
              <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="inline-flex items-center gap-1 border-2 border-ink bg-white px-2.5 py-1.5 shadow-neo-sm disabled:opacity-40">
                <ArrowLeft className="h-3.5 w-3.5" /> Prev
              </button>
              <span className="font-mono text-sm border-2 border-ink bg-white px-2 py-0.5">{page}/{totalPages}</span>
              <button type="button" disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)} className="inline-flex items-center gap-1 border-2 border-ink bg-white px-2.5 py-1.5 shadow-neo-sm disabled:opacity-40">
                Next <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MODAL DETAIL & VERIFIKASI */}
      <Modal
        open={selectedTx !== null}
        onClose={() => setSelectedTx(null)}
        title="Detail Transaksi"
        description={selectedTx ? `ID: ${selectedTx.id}` : undefined}
      >
        {selectedTx && (
          <div className="space-y-4">
            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-2">
              <div className="border-2 border-ink bg-white p-2 shadow-neo-sm">
                <span className="flex items-center gap-1 text-[10px] font-bold text-muted uppercase"><Package className="h-3 w-3" /> Paket</span>
                <p className="font-bold text-sm">{selectedTx.packageName}</p>
              </div>
              <div className="border-2 border-ink bg-white p-2 shadow-neo-sm">
                <span className="flex items-center gap-1 text-[10px] font-bold text-muted uppercase"><CreditCard className="h-3 w-3" /> Total</span>
                <p className="font-bold text-sm text-brand">{formatIDR(selectedTx.price)}</p>
              </div>
              <div className="col-span-2 border-2 border-ink bg-white p-2 shadow-neo-sm">
                <span className="flex items-center gap-1 text-[10px] font-bold text-muted uppercase"><User className="h-3 w-3" /> Email</span>
                <p className="font-bold text-sm truncate">{selectedTx.email}</p>
              </div>
              <div className="col-span-2 border-2 border-ink bg-white p-2 shadow-neo-sm">
                <span className="flex items-center gap-1 text-[10px] font-bold text-muted uppercase"><Calendar className="h-3 w-3" /> Waktu Transaksi</span>
                <p className="font-bold text-sm">{formatDateTime(selectedTx.createdAt)}</p>
              </div>
            </div>

            {/* Foto Bukti */}
            <div>
              <p className="mb-1 font-heading text-xs font-bold uppercase tracking-wider text-ink">Bukti Pembayaran</p>
              <div className="border-2 border-ink bg-canvas p-1 shadow-neo-sm min-h-[200px] flex items-center justify-center relative">
                {selectedTx.proofRef && !imgError ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={`/api/payment/proof/${selectedTx.id}`}
                    alt="Bukti Pembayaran"
                    className="max-h-[40vh] w-full object-contain"
                    onError={() => setImgError(true)}
                  />
                ) : (
                  <p className="text-xs font-bold text-danger p-4 text-center">
                    {selectedTx.proofRef ? "Gagal memuat gambar. Pastikan API route berjalan atau transaksi ini dibuat setelah update." : "Tidak ada foto bukti."}
                  </p>
                )}
              </div>
            </div>

            {/* Tombol Verifikasi (Khusus Owner & PENDING) */}
            {isOwner && selectedTx.status === "PENDING" && (
              <div className="flex gap-2 border-t-2 border-ink pt-4">
                <button
                  type="button"
                  onClick={() => handleVerify(selectedTx.id, "approve")}
                  disabled={processingId === selectedTx.id}
                  className="flex-1 inline-flex items-center justify-center gap-2 border-2 border-ink bg-success px-4 py-2 text-sm font-bold text-white shadow-neo-sm hover:-translate-y-0.5 hover:shadow-neo disabled:opacity-50"
                >
                  {processingId === selectedTx.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  SETUJUI (PAID)
                </button>
                <button
                  type="button"
                  onClick={() => handleVerify(selectedTx.id, "reject")}
                  disabled={processingId === selectedTx.id}
                  className="flex-1 inline-flex items-center justify-center gap-2 border-2 border-ink bg-danger px-4 py-2 text-sm font-bold text-white shadow-neo-sm hover:-translate-y-0.5 hover:shadow-neo disabled:opacity-50"
                >
                  {processingId === selectedTx.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
                  TOLAK
                </button>
              </div>
            )}
            
            {/* Kalo user biasa & EXPIRED, munculin tombol klaim */}
            {!isOwner && selectedTx.status === "EXPIRED" && (
               <div className="border-t-2 border-ink pt-4">
                  <a href="https://t.me/support" target="_blank" rel="noreferrer" className="btn-neo w-full bg-brand px-4 py-2 text-sm text-white shadow-neo-sm">
                    Hubungi Support <ExternalLink className="h-4 w-4" />
                  </a>
               </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
