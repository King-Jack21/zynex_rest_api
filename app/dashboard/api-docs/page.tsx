
// app/dashboard/api-docs/page.tsx
import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getProfile } from "@/lib/redis";
import { endpoints } from "@/config/endpoints";
import { DocsShell } from "@/components/api-docs/docs-shell";

export const metadata: Metadata = {
  title: "API Docs",
  robots: { index: false },
};

export default async function ApiDocsPage() {
  const session = await auth();
  if (!session?.user?.email) redirect("/?signin=1");
  const profile = await getProfile(session.user.email);
  if (!profile) redirect("/?signin=1");

  return (
    <div className="space-y-8 pb-10">
      <header className="border-b-2 border-ink pb-4">
        <h1 className="font-display text-3xl font-black tracking-tight md:text-4xl">
          API <span className="bg-accent-yellow px-2 border-2 border-ink">Docs</span>
        </h1>
        <p className="mt-2 font-medium text-muted">
          Katalog endpoint gateway. Pilih folder kategori, isi parameter, lalu jalankan langsung dari dashboard.
        </p>
      </header>
      <Suspense fallback={
        <div className="h-64 animate-pulse border-2 border-ink bg-canvas shadow-neo" />
      }>
        <DocsShell endpoints={endpoints} apiKey={profile.apiKey} />
      </Suspense>
    </div>
  );
}
