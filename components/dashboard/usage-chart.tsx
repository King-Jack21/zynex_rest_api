"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { UsagePoint } from "@/types";

export function UsageChart({ data }: { data: UsagePoint[] }) {
  return (
    <div className="border border-line bg-white p-4">
      <div className="flex items-baseline justify-between">
        <h3 className="font-heading text-sm font-bold">Request Activity</h3>
        <span className="text-xs text-muted">7 hari terakhir</span>
      </div>
      <div className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#666666" }} stroke="#E5E5E5" />
            <YAxis tick={{ fontSize: 11, fill: "#666666" }} stroke="#E5E5E5" allowDecimals={false} />
            <Tooltip
              contentStyle={{ fontSize: 12, border: "1px solid #E5E5E5", borderRadius: 6 }}
              labelStyle={{ color: "#666666" }}
            />
            <Area
              type="monotone"
              dataKey="requests"
              name="Request"
              stroke="#0055FF"
              fill="#0055FF"
              fillOpacity={0.08}
              strokeWidth={1.75}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
