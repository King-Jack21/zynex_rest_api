import { cn } from "@/lib/utils";

export interface StatBlock {
  label: string;
  value: string;
  delta?: string;
  deltaTone?: "up" | "down";
}

export function StatBlocks({ items }: { items: StatBlock[] }) {
  return (
    <div className="grid grid-cols-2 border border-line bg-white md:grid-cols-4">
      {items.map((item, index) => (
        <div
          key={item.label}
          className={cn(
            "px-4 py-4 md:px-6",
            index !== 0 && "border-l border-line",
            index >= 2 && "border-t border-line md:border-t-0",
          )}
        >
          <p className="text-xs font-medium uppercase tracking-wide text-muted">{item.label}</p>
          <p className="mt-1 font-display text-2xl font-black tracking-tight md:text-3xl">{item.value}</p>
          {item.delta && (
            <p className={cn("mt-1 text-xs font-medium", item.deltaTone === "down" ? "text-danger" : "text-success")}>
              {item.delta}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
