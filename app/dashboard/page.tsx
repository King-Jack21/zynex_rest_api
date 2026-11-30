// app/dashboard/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Gauge } from "lucide-react";
import { auth } from "@/lib/auth";
import { getProfile, getRequestLogs, listTransactions } from "@/lib/redis";
import { StatBlocks } from "@/components/dashboard/stat-blocks";
import { ApiKeyPanel } from "@/components/dashboard/api-key-panel";
import { UsageChart } from "@/components/dashboard/usage-chart";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { formatNumber } from "@/lib/utils";
import type { UsagePoint } from "@/types";

export const metadata: Metadata = {
  title: "Overview",
  robots: { index: false },
};

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.email) redirect("/?signin=1");
  const profile = await getProfile(session.user.email);
  if (!profile) redirect("/?signin=1");

  const logs = await getRequestLogs(profile.email, 25);
  const transactions = await listTransactions(profile.email);
  const paidCount = transactions.filter((tx) => tx.status === "PAID").length;

  const days: UsagePoint[] = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    return {
      date: date.toLocaleDateString("id-ID", { day: "numeric", month: "short" }),
      requests: 0,
    };
  });
  const dayMap = new Map(days.map((point) => [point.date, point]));
  for (const log of logs) {
    const key = new Date(log.at).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
    const point = dayMap.get(key);
    if (point) point.requests += 1;
  }

  const owner = profile.role === "owner";
  const stats = [
    { label: "Sisa Kuota", value: owner ? "∞" : formatNumber(profile.limit) },
    { label: "Request Berhasil", value: formatNumber(profile.usedRequests) },
    { label: "Transaksi Dibayar", value: formatNumber(paidCount) },
    { label: "Terekam 7 Hari", value: formatNumber(logs.length) },
  ];

  const totalUsedAndRemaining = profile.usedRequests + Math.max(profile.limit, 0);
  const usageRatio =
    totalUsedAndRemaining > 0 ? Math.round((profile.usedRequests / totalUsedAndRemaining) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-black tracking-tight md:text-3xl">Overview</h1>
          <p className="mt-1 font-medium text-muted">Ringkasan kuota, aktivitas, dan transaksi akunmu.</p>
        </div>
        {!owner && profile.limit <= 0 && (
          <Link href="/pricing" className="btn-neo bg-accent-yellow px-4 py-2.5 text-sm">
            Beli Paket
          </Link>
        )}
      </div>

      {/* Stat Blocks - We override the component by wrapping it or relying on global css */}
      <StatBlocks items={stats} />

      {/* Chart & Side Panel Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 border-2 border-ink bg-white shadow-neo p-0 overflow-hidden flex flex-col">
          <UsageChart data={days} />
        </div>
        <div className="space-y-6 lg:col-span-4 flex flex-col">
          <div className="border-2 border-ink bg-white shadow-neo p-0 overflow-hidden">
            <ApiKeyPanel apiKey={profile.apiKey} role={profile.role} />
          </div>
          
          <div className="border-2 border-ink bg-white p-4 shadow-neo flex-1">
            <div className="flex items-center justify-between text-xs mb-3">
              <span className="font-heading font-bold uppercase tracking-wide text-ink">Pemakaian tercatat</span>
              <span className="font-mono font-bold text-ink">{usageRatio}%</span>
            </div>
            <div className="h-3 overflow-hidden border-2 border-ink bg-white">
              <div className="h-full bg-accent-yellow border-r-2 border-ink" style={{ width: `${Math.min(100, usageRatio)}%` }} />
            </div>
            {owner ? (
              <p className="mt-4 text-xs font-bold text-success">
                Upstream master key aktif — kuota lokal owner tidak terbatas.
              </p>
            ) : profile.limit <= 0 ? (
              <div className="mt-4">
                <p className="text-xs font-medium text-muted">Kuota habis. Beli paket untuk melanjutkan request.</p>
                <Link href="/pricing" className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline">
                  <Gauge className="h-3.5 w-3.5" aria-hidden />
                  Lihat paket tersedia
                </Link>
              </div>
            ) : (
              <p className="mt-4 text-xs font-medium text-muted">
                Sisa <strong className="text-ink">{formatNumber(profile.limit)}</strong> request berhasil tersedia.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="border-2 border-ink bg-white shadow-neo p-0 overflow-hidden">
        <RecentActivity logs={logs} />
      </div>
    </div>
  );
      }
