"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { CheckCircle2, FileImage, Loader2, Trash2, UploadCloud } from "lucide-react";
import type { Package } from "@/types";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { PROOF_LIMITS } from "@/lib/validators";
import { env } from "@/lib/env";
import { formatIDR } from "@/lib/utils";
import { formatDuration, formatRequests } from "@/config/pricing";

type Phase = "form" | "submitting" | "done";

interface PaymentModalProps {
  package: Package | null;
  open: boolean;
  onClose: () => void;
}

export function PaymentModal({ package: pkg, open, onClose }: PaymentModalProps) {
  const [phase, setPhase] = useState<Phase>("form");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && pkg) {
      setPhase("form");
      setError(null);
      setTransactionId(null);
    }
  }, [open, pkg]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function validateFile(candidate: File): string | null {
    if (!PROOF_LIMITS.allowedMimes.includes(candidate.type as (typeof PROOF_LIMITS.allowedMimes)[number])) {
      return "Format file harus JPG, PNG, atau WEBP.";
    }
    if (candidate.size > PROOF_LIMITS.maxBytes) {
      return "Ukuran file maksimal 2 MB.";
    }
    return null;
  }

  function handleFilePicked(candidate: File | undefined) {
    if (!candidate) return;
    const problem = validateFile(candidate);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    if (preview) URL.revokeObjectURL(preview);
    setFile(candidate);
    setPreview(URL.createObjectURL(candidate));
  }

  async function submit() {
    if (!pkg) return;
    if (!file) {
      setError("Unggah foto bukti pembayaran terlebih dahulu.");
      return;
    }
    setPhase("submitting");
    setError(null);
    try {
      const form = new FormData();
      form.append("packageId", pkg.id);
      form.append("file", file);
      const response = await fetch("/api/payment/upload", { method: "POST", body: form });
      const json = (await response.json()) as {
        success: boolean;
        data?: { transactionId: string };
        error?: { message: string };
      };
      if (!response.ok || !json.success || !json.data) {
        throw new Error(json.error?.message ?? "Gagal mengunggah bukti pembayaran.");
      }
      setTransactionId(json.data.transactionId);
      setPhase("done");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Gagal mengunggah bukti pembayaran.");
      setPhase("form");
    }
  }

  function close() {
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title="Konfirmasi Pembayaran"
      description={pkg ? `${pkg.name} · ${formatRequests(pkg.requests)} request · ${formatDuration(pkg.durationDays)}` : undefined}
      size="lg"
    >
      {pkg && phase !== "done" && (
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-muted">Total pembayaran</p>
            <p className="mt-1 font-display text-4xl font-black">{formatIDR(pkg.price)}</p>

            <div className="mt-5 flex justify-center border-2 border-dashed border-line bg-canvas p-4">
              <Image
                src={env.NEXT_PUBLIC_QRIS_IMAGE_URL}
                alt="Kode QRIS pembayaran"
                width={280}
                height={280}
                className="h-auto w-full max-w-[240px]"
                unoptimized
              />
            </div>
            <p className="mt-2 text-center font-mono text-xs text-muted">{env.NEXT_PUBLIC_MERCHANT_NAME}</p>
          </div>

          <div>
            <ol className="space-y-2.5 text-sm">
              {[
                "Buka aplikasi e-wallet atau mobile banking yang mendukung QRIS.",
                "Pindai kode QR di samping ini.",
                "Bayar sesuai nominal persis di atas.",
                "Simpan screenshot struk pembayaran.",
                "Unggah bukti pada area di bawah.",
              ].map((step, index) => (
                <li key={index} className="flex gap-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center border border-ink font-mono text-xs font-bold">
                    {index + 1}
                  </span>
                  <span className="text-muted">{step}</span>
                </li>
              ))}
            </ol>

            <div className="mt-5">
              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(event) => handleFilePicked(event.target.files?.[0])}
              />
              {preview ? (
                <div className="border-2 border-ink bg-white p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={preview} alt="Pratinjau bukti pembayaran" className="max-h-48 w-full object-contain" />
                  <div className="mt-3 flex items-center justify-between">
                    <span className="flex items-center gap-2 text-xs text-muted">
                      <FileImage className="h-4 w-4" aria-hidden />
                      {file?.name} · {file ? Math.round(file.size / 1024) : 0} KB
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setFile(null);
                        setPreview(null);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-danger hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden /> Hapus
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center gap-2 border-2 border-dashed border-ink/50 bg-canvas px-4 py-8 text-center transition-colors hover:border-brand hover:bg-brand-soft"
                >
                  <UploadCloud className="h-7 w-7 text-brand" strokeWidth={2} aria-hidden />
                  <span className="text-sm font-bold">Klik untuk unggah bukti</span>
                  <span className="text-xs text-muted">JPG / PNG / WEBP · maksimal 2 MB</span>
                </button>
              )}

              {error && <p role="alert" className="mt-3 text-xs font-medium text-danger">{error}</p>}

              <Button
                variant="primary"
                className="mt-4 w-full"
                disabled={phase === "submitting"}
                onClick={submit}
              >
                {phase === "submitting" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                    Mengirim bukti…
                  </>
                ) : (
                  "Kirim Bukti"
                )}
              </Button>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                Transaksi kedaluwarsa dalam 24 jam jika belum disetujui owner. Kamu akan mendapat notifikasi di dashboard.
              </p>
            </div>
          </div>
        </div>
      )}

      {pkg && phase === "done" && (
        <div className="py-6 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-success" strokeWidth={1.75} aria-hidden />
          <h3 className="mt-4 font-display text-2xl font-black">Bukti terkirim</h3>
          <p className="mt-2 text-sm text-muted">
            Menunggu persetujuan owner. Jika disetujui, kuota paket langsung masuk ke akunmu.
          </p>
          <p className="mx-auto mt-5 inline-block border border-line bg-canvas px-3 py-2 font-mono text-xs">
            ID transaksi: {transactionId}
          </p>
          <div className="mt-6">
            <Button variant="yellow" onClick={close}>Tutup</Button>
          </div>
        </div>
      )}
    </Modal>
  );
  }
                      
