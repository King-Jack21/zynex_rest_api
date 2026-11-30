"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { activeEndpointCount, endpointCategories, totalEndpointCount } from "@/config/endpoints";
import { pricingData } from "@/config/pricing";
import { formatNumber } from "@/lib/utils";

function Counter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    const duration = 900;
    let raf = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      setDisplay(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);

  return (
    <span ref={ref} className="font-display text-4xl font-black tracking-tight md:text-5xl">
      {formatNumber(display)}
      {suffix}
    </span>
  );
}

const stats = [
  { value: activeEndpointCount, suffix: "", label: "Endpoint aktif" },
  { value: totalEndpointCount, suffix: "", label: "Total terdaftar" },
  { value: endpointCategories.length, suffix: "", label: "Kategori endpoint" },
  { value: pricingData.length, suffix: "", label: "Paket tersedia" },
];

export function Stats() {
  return (
    <section className="border-y-[3px] border-ink bg-white py-14" aria-label="Statistik platform">
      <div className="container-shell grid grid-cols-2 gap-8 md:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="text-center md:text-left">
            <Counter value={stat.value} suffix={stat.suffix} />
            <p className="mt-2 font-heading text-xs font-bold uppercase tracking-widest text-muted">
              {stat.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
