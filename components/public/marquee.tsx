import { Zap } from "lucide-react";
import { MARQUEE_ITEMS } from "@/config/constants";

export function Marquee() {
  const items = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];
  return (
    <div className="overflow-hidden border-y-[3px] border-ink bg-accent-yellow py-3" aria-hidden>
      <div className="marquee-track animate-marquee">
        {items.map((item, index) => (
          <span
            key={`${item}-${index}`}
            className="mx-6 inline-flex items-center gap-2 whitespace-nowrap font-mono text-sm font-bold uppercase tracking-wide"
          >
            <Zap className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden />
            /api/v1/{item}
          </span>
        ))}
      </div>
    </div>
  );
}
