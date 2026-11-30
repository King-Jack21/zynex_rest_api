"use client";

import { useState } from "react";
import type { Package } from "@/types";
import { PricingCard } from "./pricing-card";
import { PaymentModal } from "../payment/payment-modal";

export function PricingGrid({ packages: packagesList }: { packages: Package[] }) {
  const [selected, setSelected] = useState<Package | null>(null);

  return (
    <>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
        {packagesList.map((pkg) => (
          <PricingCard key={pkg.id} pkg={pkg} onSelect={setSelected} />
        ))}
      </div>
      <PaymentModal package={selected} open={selected !== null} onClose={() => setSelected(null)} />
    </>
  );
}
