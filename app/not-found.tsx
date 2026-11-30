import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4">
      <div className="card-neo max-w-lg p-10 text-center">
        <Compass className="mx-auto h-12 w-12 text-brand" strokeWidth={2.5} aria-hidden />
        <p className="mt-6 font-mono text-sm font-medium text-muted">ERROR_404</p>
        <h1 className="mt-2 font-display text-5xl font-black tracking-tight">Halaman hilang</h1>
        <p className="mt-3 text-sm text-muted">
          Alamat yang kamu tuju tidak tersedia atau sudah dipindahkan.
        </p>
        <Link href="/" className="btn-neo mt-8 bg-accent-yellow px-6 py-3">
          <ArrowLeft className="h-4 w-4" strokeWidth={2.5} aria-hidden />
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
