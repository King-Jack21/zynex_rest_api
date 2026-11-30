import Link from "next/link";
import { ArrowRight } from "lucide-react";

const dotPattern =
  "url(\"data:image/svg+xml,%3Csvg width='24' height='24' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='2' cy='2' r='1.5' fill='%23ffffff' fill-opacity='0.12'/%3E%3C/svg%3E\")";

export function CtaSection() {
  return (
    <section className="border-y-[3px] border-ink bg-accent-purple py-20 md:py-28" aria-labelledby="cta-title">
      <div className="container-shell" style={{ backgroundImage: dotPattern }}>
        <div className="max-w-2xl">
          <h2 id="cta-title" className="font-display text-4xl font-black leading-tight tracking-tight text-white md:text-6xl">
            Siap upgrade bot-mu hari ini.
          </h2>
          <p className="mt-5 text-base leading-relaxed text-white/80 md:text-lg">
            Pilih paket sesuai kebutuhan request, bayar via QRIS, dan mulai memanggil endpoint dalam hitungan menit.
          </p>
          <Link href="/pricing" className="btn-neo mt-8 bg-accent-yellow px-7 py-3.5 text-base text-ink">
            Lihat Paket Harga
            <ArrowRight className="h-5 w-5" strokeWidth={2.5} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
