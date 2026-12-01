// app/tempmail/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Mail, Copy, RefreshCw, Trash2, Plus, ArrowLeft, CheckCircle2, Loader2, Info } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { id as localeId } from "date-fns/locale";
import type { TempMailInbox, TempMailMessage } from "@/types";

export default function TempMailPage() {
  const [inbox, setInbox] = useState<TempMailInbox | null>(null);
  const [messages, setMessages] = useState<TempMailMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedMsg, setSelectedMsg] = useState<TempMailMessage | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load dari localStorage pas pertama buka
  useEffect(() => {
    const savedToken = localStorage.getItem("tempmail_token");
    if (savedToken) {
      fetchInbox(savedToken);
    } else {
      createInbox();
    }
  }, []);

  // Polling tiap 10 detik
  useEffect(() => {
    if (!inbox) return;
    const interval = setInterval(() => {
      fetchInbox(inbox.token, true);
    }, 10000);
    return () => clearInterval(interval);
  }, [inbox]);

  async function createInbox() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/tempmail/create", { method: "POST" });
      const json = await res.json();
      if (!json.success) throw new Error(json.error.message);
      
      setInbox(json.data);
      setMessages([]);
      localStorage.setItem("tempmail_token", json.data.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal membuat email.");
    } finally {
      setLoading(false);
    }
  }

  async function fetchInbox(token: string, silent = false) {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/tempmail/inbox", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error.message);
      
      setInbox(json.data.inbox);
      setMessages(json.data.messages);
    } catch (err) {
      if (!silent) setError(err instanceof Error ? err.message : "Gagal memuat inbox.");
    } finally {
      if (!silent) setLoading(false);
    }
  }

  async function deleteMessage(id: string) {
    if (!inbox || !confirm("Hapus pesan ini?")) return;
    try {
      await fetch(`/api/tempmail/message/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${inbox.token}` },
      });
      setMessages((prev) => prev.filter((m) => m.id !== id));
      if (selectedMsg?.id === id) setSelectedMsg(null);
    } catch {
      alert("Gagal menghapus pesan.");
    }
  }

  function copyEmail() {
    if (!inbox) return;
    navigator.clipboard.writeText(inbox.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="container-shell py-10 space-y-6 min-h-[80vh]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-ink pb-4">
        <div>
          <h1 className="font-display text-3xl font-black tracking-tight md:text-4xl">
            Temp <span className="bg-accent-yellow px-2 border-2 border-ink">Mail</span>
          </h1>
          <p className="mt-2 font-medium text-muted">Email sementara otomatis, tanpa perlu registrasi.</p>
        </div>
        <Link href="/" className="btn-neo bg-white px-4 py-2 text-sm shadow-neo-sm">
          <ArrowLeft className="h-4 w-4" /> Kembali
        </Link>
      </div>

      {error && (
        <div className="border-2 border-ink bg-danger p-4 text-white font-bold shadow-neo">
          {error}
        </div>
      )}

      {/* Email Address Bar */}
      <div className="border-2 border-ink bg-accent-purple p-4 shadow-neo">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex-1">
            <p className="font-heading text-xs font-bold uppercase tracking-wider text-white mb-1">Alamat Email Kamu</p>
            <div className="flex items-center gap-2">
              {inbox ? (
                <span className="text-xl font-mono font-black text-white select-all break-all">{inbox.email}</span>
              ) : (
                <span className="text-xl font-mono font-black text-white/50 animate-pulse">Membuat email...</span>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={copyEmail}
              disabled={!inbox}
              className="flex items-center gap-2 border-2 border-ink bg-white px-4 py-2 font-bold shadow-neo-sm hover:-translate-y-0.5 transition-transform disabled:opacity-50"
            >
              {copied ? <CheckCircle2 className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
              {copied ? "Tersalin!" : "Salin"}
            </button>
            <button
              onClick={createInbox}
              disabled={loading}
              className="flex items-center gap-2 border-2 border-ink bg-accent-yellow px-4 py-2 font-bold shadow-neo-sm hover:-translate-y-0.5 transition-transform disabled:opacity-50"
            >
              <Plus className="h-4 w-4" /> Email Baru
            </button>
          </div>
        </div>
      </div>

      {/* Inbox & Detail Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* List Pesan */}
        <div className="lg:col-span-5 border-2 border-ink bg-white shadow-neo h-[600px] flex flex-col">
          <div className="border-b-2 border-ink bg-canvas px-4 py-3 flex justify-between items-center">
            <h2 className="font-heading font-bold uppercase">Pesan Masuk ({messages.length})</h2>
            <button onClick={() => inbox && fetchInbox(inbox.token)} disabled={loading} className="p-1.5 border-2 border-ink bg-white shadow-neo-sm hover:bg-accent-yellow transition-colors">
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            {loading && messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-muted">
                <Loader2 className="h-8 w-8 animate-spin mb-2" />
                <p className="font-bold">Memuat pesan...</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-muted p-6 text-center">
                <Mail className="h-12 w-12 mb-2 opacity-50" />
                <p className="font-bold">Belum ada pesan masuk.</p>
                <p className="text-xs mt-1">Kirim email ke alamat di atas untuk melihat pesannya di sini.</p>
              </div>
            ) : (
              <ul className="divide-y-2 divide-ink">
                {messages.map((msg) => (
                  <li key={msg.id}>
                    <button
                      onClick={() => setSelectedMsg(msg)}
                      className={`w-full text-left p-3 transition-colors ${selectedMsg?.id === msg.id ? 'bg-accent-yellow' : 'hover:bg-canvas'}`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-bold text-sm truncate pr-2">{msg.from}</span>
                        <span className="text-[10px] font-bold text-muted whitespace-nowrap">
                          {formatDistanceToNow(msg.receivedAt, { addSuffix: true, locale: localeId })}
                        </span>
                      </div>
                      <div className="font-bold text-sm truncate">{msg.subject}</div>
                      <div className="text-xs text-muted truncate">{msg.text.substring(0, 50)}...</div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Detail Pesan */}
        <div className="lg:col-span-7 border-2 border-ink bg-white shadow-neo h-[600px] flex flex-col">
          {selectedMsg ? (
            <>
              <div className="border-b-2 border-ink bg-accent-yellow px-4 py-3 flex justify-between items-start">
                <div>
                  <h2 className="font-bold text-lg">{selectedMsg.subject}</h2>
                  <p className="text-xs font-medium mt-1">Dari: <span className="font-bold">{selectedMsg.from}</span></p>
                  <p className="text-xs font-medium">Ke: {selectedMsg.to}</p>
                </div>
                <button onClick={() => deleteMessage(selectedMsg.id)} className="p-1.5 border-2 border-ink bg-danger text-white shadow-neo-sm hover:-translate-y-0.5 transition-transform">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                {selectedMsg.html ? (
                  <div dangerouslySetInnerHTML={{ __html: selectedMsg.html }} className="prose prose-sm max-w-none" />
                ) : (
                  <pre className="whitespace-pre-wrap font-sans text-sm">{selectedMsg.text}</pre>
                )}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-muted">
              <Info className="h-12 w-12 mb-2 opacity-50" />
              <p className="font-bold">Pilih pesan untuk dibaca</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
