// app/dashboard/history/page.tsx
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getProfile, listTransactions } from "@/lib/redis";
import { HistoryTable } from "@/components/dashboard/history-table-v2";

export const metadata: Metadata = {
  title: "Riwayat Transaksi",
  robots: { index: false },
};

export default async function HistoryPage() {
  const session = await auth();
  if (!session?.user?.email) redirect("/?signin=1");
  const profile = await getProfile(session.user.email);
  if (!profile) redirect("/?signin=1");

  const transactions =
    profile.role === "owner" ? await listTransactions() : await listTransactions(profile.email);

  return (
    <div className="space-y-6 pb-10">
      <header className="border-b-2 border-ink pb-4">
        <h1 className="font-display text-3xl font-black tracking-tight md:text-4xl">
          Riwayat <span className="bg-accent-yellow px-2 border-2 border-ink">Transaksi</span>
        </h1>
        <p className="mt-2 font-medium text-muted">Status pembayaran paket dan bukti yang kamu unggah.</p>
      </header>
      <HistoryTable transactions={transactions} isOwner={profile.role === "owner"} userEmail={profile.email} />
    </div>
  );
}
