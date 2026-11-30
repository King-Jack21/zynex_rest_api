// components/dashboard/stat-block.tsx
import { cn } from "@/lib/utils";

export interface StatBlock {
  label: string;
  value: string;
  delta?: string;
  deltaTone?: "up" | "down";
}

export function StatBlocks({ items }: { items: StatBlock[] }) {
  // Palet warna neo-brutalist
  const palettes = [
    "bg-accent-yellow text-ink", // Kuning
    "bg-accent-purple text-white", // Ungu
    "bg-white text-ink", // Putih
    "bg-brand text-white", // Biru
  ];

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {items.map((item, index) => {
        const bgStyle = palettes[index % palettes.length];
        
        return (
          <div
            key={item.label}
            className={cn(
              "flex flex-col justify-between border-2 border-ink p-4 md:p-5 shadow-neo transition-all duration-150 hover:-translate-y-1 hover:shadow-neo-lg",
              bgStyle
            )}
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-widest opacity-80">{item.label}</p>
              <p className="mt-2 font-display text-3xl font-black tracking-tight md:text-4xl">{item.value}</p>
            </div>
            
            {item.delta && (
              <div className="mt-3">
                <span
                  className={cn(
                    "inline-block border-2 border-ink px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wider",
                    item.deltaTone === "down"
                      ? "bg-danger text-white"
                      : "bg-success text-white"
                  )}
                >
                  {item.delta}
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
