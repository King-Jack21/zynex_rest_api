import type { Package } from "@/types";

export interface PricedPackage extends Package {}

export const pricingData: PricedPackage[] = [
  { id: "minimize", name: "Minimize", requests: 5000, durationDays: 30, price: 10000 },
  { id: "minimize-v2", name: "Minimize V2", requests: 5000, durationDays: 90, price: 25000 },
  { id: "marvest", name: "Marvest", requests: 10000, durationDays: 30, price: 18000 },
  {
    id: "marvest-v2",
    name: "Marvest V2",
    requests: 10000,
    durationDays: 60,
    price: 25000,
    featured: true,
    tagline: "Paling populer untuk bot produksi",
  },
  { id: "pandanium", name: "Pandanium", requests: 20000, durationDays: 30, price: 35000 },
  { id: "croacher", name: "Croacher", requests: 50000, durationDays: 30, price: 50000 },
  { id: "proxmite", name: "Proxmite", requests: 50000, durationDays: 90, price: 55000 },
  { id: "flomine", name: "Flomine", requests: 100000, durationDays: 180, price: 85000 },
  { id: "extrabal", name: "Extrabal", requests: 50000, durationDays: 360, price: 75000 },
  { id: "foxgard", name: "Foxgard", requests: 100000, durationDays: 360, price: 160000 },
];

export function getPackageById(id: string): PricedPackage | undefined {
  return pricingData.find((pkg) => pkg.id === id);
}

const idrFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

/** Format an integer rupiah amount, e.g. 25000 -> "Rp25.000". */
export function formatIDR(amount: number): string {
  return idrFormatter.format(amount).replace("Rp", "Rp");
}

/** Format thousands with dots, e.g. 50000 -> "50.000". */
export function formatRequests(requests: number): string {
  return new Intl.NumberFormat("id-ID").format(requests);
}

export function formatDuration(days: number): string {
  if (days % 30 === 0 && days >= 30) {
    const months = days / 30;
    return months === 1 ? "1 bulan" : `${months} bulan`;
  }
  if (days % 360 === 0) return `${days / 360} tahun`;
  return `${days} hari`;
}
