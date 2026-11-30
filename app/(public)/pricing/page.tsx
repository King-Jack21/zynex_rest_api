import type { Metadata } from "next";
import { pricingData } from "@/config/pricing";
import { PricingGrid } from "@/components/public/pricing/pricing-grid";

export const metadata: Metadata = {
  title: "Harga Paket",
  description: "Pilih paket request Zynex sesuai kebutuhan bot: mulai dari 5.000 hingga 100.000 request dengan durasi harian hingga tahunan.",
  openGraph: {
    title: "Harga Paket | Zynex",
    description: "Paket request QRIS untuk gateway REST API Zynex.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "OfferCatalog",
  name: "Paket Request Zynex",
  itemListElement: pricingData.map((pkg, index) => ({
    "@type": "Offer",
    position: index + 1,
    name: pkg.name,
    price: pkg.price,
    priceCurrency: "IDR",
    description: `${pkg.requests} request berhasil · aktif ${pkg.durationDays} hari`,
  })),
};

export default function PricingPage() {
  return (
    <main className="py-16 md:py-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="container-shell">
        <p className="font-heading text-xs font-bold uppercase tracking-widest text-brand">Harga paket</p>
        <h1 className="mt-3 max-w-3xl font-display text-3xl font-black tracking-tight md:text-5xl">
          Pilih paket sesuai skala bot-mu.
        </h1>
        <p className="mt-4 max-w-2xl text-muted">
          Semua paket memakai kuota request berhasil: gagal karena kesalahan upstream tidak mengurangi saldo.
          Pembayaran via QRIS dan diverifikasi manual oleh owner.
        </p>
        <div className="mt-12">
          <PricingGrid packages={pricingData} />
        </div>
      </div>
    </main>
  );
}
