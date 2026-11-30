import Link from "next/link";
import { Inbox } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { timeAgo } from "@/lib/utils";
import type { RequestLogEntry } from "@/types";

export function RecentActivity({ logs }: { logs: RequestLogEntry[] }) {
  return (
    <div className="border border-line bg-white">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <h3 className="font-heading text-sm font-bold">Aktivitas Terbaru</h3>
        <Link href="/dashboard/history" className="text-xs font-medium text-brand hover:underline">
          Lihat semua
        </Link>
      </div>
      {logs.length === 0 ? (
        <div className="flex flex-col items-center px-4 py-12 text-center">
          <Inbox className="h-8 w-8 text-muted" strokeWidth={1.5} />
          <p className="mt-3 text-sm font-medium">Belum ada request</p>
          <p className="mt-1 max-w-xs text-xs text-muted">
            Panggil endpoint pertama lewat API Docs, lalu riwayat request akan tampil di sini.
          </p>
          <Link href="/dashboard/api-docs" className="mt-4 text-xs font-medium text-brand hover:underline">
            Buka API Docs
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr>
                <th className="th-cell">Waktu</th>
                <th className="th-cell">Endpoint</th>
                <th className="th-cell">Status</th>
                <th className="th-cell">Latensi</th>
              </tr>
            </thead>
            <tbody>
              {logs.slice(0, 5).map((log) => (
                <tr key={`${log.at}-${log.relPath}`} className="hover:bg-canvas">
                  <td className="td-cell text-muted">{timeAgo(log.at)}</td>
                  <td className="td-cell font-mono text-xs">/api/v1/{log.relPath}</td>
                  <td className="td-cell">
                    <Badge tone={log.upstreamStatus >= 200 && log.upstreamStatus < 300 ? "green" : "red"} dot>
                      {log.upstreamStatus}
                    </Badge>
                  </td>
                  <td className="td-cell font-mono text-xs text-muted">{log.durationMs} ms</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
