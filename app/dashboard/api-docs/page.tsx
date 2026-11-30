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
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-2xl font-black tracking-tight md:text-3xl">API Docs</h1>
        <p className="mt-1 text-sm text-muted">
          Katalog endpoint gateway. Pilih kategori, isi parameter, lalu jalankan langsung dari dashboard.
        </p>
      </header>
      <Suspense fallback={<div className="h-64 animate-pulse border border-line bg-white" />}>
        <DocsShell endpoints={endpoints} apiKey={profile.apiKey} />
      </Suspense>
    </div>
  );
}
