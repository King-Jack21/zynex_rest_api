"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <div className="card-neo max-w-md p-8 text-center">
        <AlertTriangle className="mx-auto h-10 w-10 text-danger" strokeWidth={1.75} aria-hidden />
        <h1 className="mt-4 font-display text-2xl font-black">Terjadi kesalahan</h1>
        <p className="mt-2 text-sm text-muted">
          {error.message || "Kesalahan tak terduga. Coba muat ulang halaman."}
        </p>
        <button type="button" onClick={reset} className="btn-neo mt-6 bg-brand px-5 py-2.5 text-white">
          <RotateCcw className="h-4 w-4" strokeWidth={2} aria-hidden />
          Muat ulang
        </button>
      </div>
    </div>
  );
}
