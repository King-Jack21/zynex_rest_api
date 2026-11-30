import Link from "next/link";
import { Send } from "lucide-react";
import { SUPPORT_TELEGRAM_URL } from "@/config/constants";

const year = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="border-t-[3px] border-ink bg-white">
      <div className="container-shell grid gap-10 py-12 md:grid-cols-3">
        <div>
          <img src="/logo-2.svg" alt="Zynex" className="h-6 w-auto" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            Gateway REST API terkelola untuk bot WhatsApp, Telegram, dan Discord. Satu key, banyak endpoint.
          </p>
        </div>
        <nav aria-label="Tautan footer">
          <h3 className="font-heading text-sm font-bold uppercase tracking-widest">Produk</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link href="/" className="text-muted hover:text-brand">Beranda</Link></li>
            <li><Link href="/pricing" className="text-muted hover:text-brand">Harga Paket</Link></li>
            <li><Link href="/dashboard/api-docs" className="text-muted hover:text-brand">Dokumentasi API</Link></li>
            <li><Link href="/dashboard/history" className="text-muted hover:text-brand">Riwayat Transaksi</Link></li>
          </ul>
        </nav>
        <div>
          <h3 className="font-heading text-sm font-bold uppercase tracking-widest">Bantuan</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <a href={SUPPORT_TELEGRAM_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-muted hover:text-brand">
                <Send className="h-4 w-4" aria-hidden />
                Grup Telegram Support
              </a>
            </li>
            <li className="text-muted">Approval pembayaran diproses oleh owner pada jam aktif.</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-shell flex flex-col items-center justify-between gap-2 py-5 text-xs text-muted md:flex-row">
          <span>© {year} Zynex (ZY REST API). Semua hak dilindungi.</span>
          <span>Dibuat dengan Next.js · Tailwind · Upstash Redis</span>
        </div>
      </div>
    </footer>
  );
}
