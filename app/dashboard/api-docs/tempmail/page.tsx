// app/dashboard/api-docs/tempmail/page.tsx
import { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "API Docs - Temp Mail",
};

export default function TempMailApiDocs() {
  return (
    <div className="space-y-8 pb-10">
      <header className="border-b-2 border-ink pb-4">
        <div className="flex items-center gap-3 mb-2">
          <Link href="/dashboard/api-docs" className="border-2 border-ink bg-white p-1 shadow-neo-sm hover:bg-accent-yellow transition-colors">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <h1 className="font-display text-3xl font-black tracking-tight md:text-4xl">
            Temp Mail <span className="bg-accent-purple text-white px-2 border-2 border-ink">API</span>
          </h1>
        </div>
        <p className="font-medium text-muted">Integrasikan layanan email sementara ke bot atau aplikasi kamu.</p>
      </header>

      <div className="space-y-6">
        {/* Endpoint 1 */}
        <div className="border-2 border-ink bg-white shadow-neo">
          <div className="border-b-2 border-ink bg-canvas px-4 py-3 flex items-center gap-2">
            <span className="border-2 border-ink bg-success px-2 py-0.5 text-xs font-black text-white shadow-neo-sm">POST</span>
            <code className="font-mono text-sm font-bold">/api/tempmail/create</code>
          </div>
          <div className="p-4">
            <p className="text-sm mb-3">Membuat alamat email sementara baru. Rate limit: 5 per hari per IP.</p>
            <div className="bg-ink text-emerald-300 p-3 font-mono text-xs overflow-x-auto">
              {`fetch('/api/tempmail/create', { method: 'POST' })\n.then(res => res.json())`}
            </div>
          </div>
        </div>

        {/* Endpoint 2 */}
        <div className="border-2 border-ink bg-white shadow-neo">
          <div className="border-b-2 border-ink bg-canvas px-4 py-3 flex items-center gap-2">
            <span className="border-2 border-ink bg-brand px-2 py-0.5 text-xs font-black text-white shadow-neo-sm">GET</span>
            <code className="font-mono text-sm font-bold">/api/tempmail/inbox</code>
          </div>
          <div className="p-4">
            <p className="text-sm mb-3">Mengambil daftar pesan masuk. Wajib menyertakan Bearer token dari endpoint create.</p>
            <div className="bg-ink text-emerald-300 p-3 font-mono text-xs overflow-x-auto">
              {`fetch('/api/tempmail/inbox', {\n  headers: { Authorization: 'Bearer <TOKEN_KAMU>' }\n})\n.then(res => res.json())`}
            </div>
          </div>
        </div>

        {/* Endpoint 3 */}
        <div className="border-2 border-ink bg-white shadow-neo">
          <div className="border-b-2 border-ink bg-canvas px-4 py-3 flex items-center gap-2">
            <span className="border-2 border-ink bg-brand px-2 py-0.5 text-xs font-black text-white shadow-neo-sm">GET</span>
            <code className="font-mono text-sm font-bold">/api/tempmail/message/:id</code>
          </div>
          <div className="p-4">
            <p className="text-sm mb-3">Mengambil detail 1 pesan (termasuk HTML).</p>
          </div>
        </div>

        {/* Endpoint 4 */}
        <div className="border-2 border-ink bg-white shadow-neo">
          <div className="border-b-2 border-ink bg-canvas px-4 py-3 flex items-center gap-2">
            <span className="border-2 border-ink bg-danger px-2 py-0.5 text-xs font-black text-white shadow-neo-sm">DELETE</span>
            <code className="font-mono text-sm font-bold">/api/tempmail/delete</code>
          </div>
          <div className="p-4">
            <p className="text-sm">Menghapus inbox dan semua pesannya secara permanen.</p>
          </div>
        </div>
      </div>
    </div>
  );
          }
