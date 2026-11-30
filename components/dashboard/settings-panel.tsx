"use client";

import { useState } from "react";
import { ExternalLink, KeyRound, RefreshCw, Trash2, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { Tooltip } from "@/components/ui/tooltip"; // <-- TAMBAHAN IMPORT DISINI
import { maskApiKey } from "@/lib/utils";
import { SUPPORT_TELEGRAM_URL } from "@/config/constants";
import type { UserProfile } from "@/types";

export function SettingsPanel({ profile }: { profile: UserProfile }) {
  const toast = useToast();
  const [apiKey, setApiKey] = useState(profile.apiKey);
  const [visible, setVisible] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  async function regenerate() {
    setBusy(true);
    try {
      const response = await fetch("/api/user/key", { method: "POST" });
      const json = (await response.json()) as {
        success: boolean;
        data?: { apiKey: string };
        error?: { message: string };
      };
      if (!response.ok || !json.success || !json.data) {
        throw new Error(json.error?.message ?? "Gagal memperbarui API key.");
      }
      setApiKey(json.data.apiKey);
      setVisible(true);
      toast.push({ title: "API key baru diterbitkan", description: "Key lama sudah tidak berlaku.", tone: "success" });
    } catch (caught) {
      toast.push({
        title: "Gagal memperbarui API key",
        description: caught instanceof Error ? caught.message : undefined,
        tone: "error",
      });
    } finally {
      setBusy(false);
      setConfirmOpen(false);
    }
  }

  const initials = profile.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="max-w-3xl space-y-6">
      <header>
        <h1 className="font-display text-2xl font-black tracking-tight md:text-3xl">Pengaturan</h1>
        <p className="mt-1 text-sm text-muted">Profil, keamanan API key, dan penghapusan akun.</p>
      </header>

      <section className="border border-line bg-white">
        <div className="flex items-center gap-2 border-b border-line px-4 py-3">
          <User className="h-4 w-4 text-muted" />
          <h2 className="font-heading text-sm font-bold">Akun</h2>
        </div>
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft font-heading text-sm font-bold text-brand">
            {initials}
          </span>
          <div className="flex-1 space-y-3">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-muted">Nama</span>
              <input readOnly value={profile.name} className="input-dark bg-canvas" aria-readonly />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-muted">Email</span>
              <input readOnly value={profile.email} className="input-dark bg-canvas font-mono text-xs" aria-readonly />
            </label>
            {profile.role === "owner" && <Badge tone="purple">Owner · akses penuh</Badge>}
          </div>
        </div>
      </section>

      <section className="border border-line bg-white">
        <div className="flex items-center gap-2 border-b border-line px-4 py-3">
          <KeyRound className="h-4 w-4 text-muted" />
          <h2 className="font-heading text-sm font-bold">API Key</h2>
        </div>
        <div className="space-y-4 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <code className="min-w-0 flex-1 truncate rounded-sm bg-canvas px-3 py-2 font-mono text-sm">
              {visible ? apiKey : maskApiKey(apiKey)}
            </code>
            <Tooltip label={visible ? "Sembunyikan" : "Tampilkan"}>
              <button
                type="button"
                onClick={() => setVisible((value) => !value)}
                className="rounded-md border border-line p-2 text-muted hover:border-brand hover:text-brand"
                aria-label={visible ? "Sembunyikan API key" : "Tampilkan API key"}
              >
                {visible ? "Sembunyikan" : "Tampilkan"}
              </button>
            </Tooltip>
            <Tooltip label="Salin key">
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(apiKey).catch(() => undefined)}
                className="rounded-md border border-line px-3 py-2 text-xs font-medium text-muted hover:border-brand hover:text-brand"
              >
                Salin
              </button>
            </Tooltip>
          </div>
          <p className="text-xs leading-relaxed text-muted">
            Terbitkan key baru jika key bocor atau terbagi ke pihak yang tidak bertanggung jawab. Key lama langsung
            dinonaktifkan.
          </p>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="inline-flex items-center gap-2 rounded-md border border-line px-3 py-2 text-xs font-semibold hover:border-brand"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Terbitkan ulang key
          </button>
        </div>
      </section>

      <section className="border border-red-200 bg-red-50/40">
        <div className="flex items-center gap-2 border-b border-red-200 px-4 py-3">
          <Trash2 className="h-4 w-4 text-danger" />
          <h2 className="font-heading text-sm font-bold text-danger">Zona Berbahaya</h2>
        </div>
        <div className="p-4">
          <p className="text-sm text-muted">
            Penghapusan akun diproses manual oleh owner demi keamanan data transaksi. Hubungi support via Telegram
            dan sertakan email terdaftar.
          </p>
          <a
            href={SUPPORT_TELEGRAM_URL}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-sm bg-danger px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Ajukan Penghapusan Akun
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </section>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Terbitkan Ulang API Key?"
        description="Key lama segera nonaktif dan semua bot yang memakainya harus diperbarui."
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setConfirmOpen(false)}
              className="rounded-md border border-line px-4 py-2 text-sm font-medium"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={regenerate}
              disabled={busy}
              className="rounded-sm bg-danger px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {busy ? "Memproses…" : "Ya, Terbitkan Baru"}
            </button>
          </div>
        }
      >
        <p className="text-sm leading-relaxed text-muted">
          Setelah key baru terbit, salin dan perbarui konfigurasi bot kamu sebelum menutup halaman ini.
        </p>
      </Modal>
    </div>
  );
  }
