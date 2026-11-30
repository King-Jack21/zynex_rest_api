import { Quote } from "lucide-react";

const testimonials = [
  {
    initials: "AR",
    name: "Andi R.",
    role: "Developer bot WhatsApp",
    quote:
      "Dulu harus kelola banyak API terpisah. Sekarang satu key Zynex, semua downloader jalan di bot produksi tanpa gangguan.",
    offset: "md:mt-0",
  },
  {
    initials: "SP",
    name: "Sari P.",
    role: "Owner grup Telegram",
    quote:
      "Proses belinya cepat: upload bukti, disetujui, langsung bisa dipakai. Dashboard-nya rapi dan kuota jelas terlihat.",
    offset: "md:mt-10",
  },
  {
    initials: "DK",
    name: "Dimas K.",
    role: "Bot Discord community",
    quote:
      "Dokumentasi endpoint lengkap dengan contoh parameter. Integrasi ke NodeJS cuma butuh satu fungsi fetch.",
    offset: "md:mt-20",
  },
];

export function Testimonials() {
  return (
    <section className="py-16 md:py-24" aria-labelledby="testimonials-title">
      <div className="container-shell">
        <p className="font-heading text-xs font-bold uppercase tracking-widest text-brand">Pengguna</p>
        <h2 id="testimonials-title" className="mt-3 font-display text-3xl font-black tracking-tight md:text-5xl">
          Diandalkan untuk bot harian.
        </h2>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((item) => (
            <figure key={item.initials} className={`card-neo p-6 ${item.offset}`}>
              <Quote className="h-6 w-6 text-brand" strokeWidth={2.5} aria-hidden />
              <blockquote className="mt-4 text-sm leading-relaxed">“{item.quote}”</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center border-2 border-ink bg-brand-soft font-heading text-sm font-bold text-brand">
                  {item.initials}
                </span>
                <span>
                  <span className="block text-sm font-bold">{item.name}</span>
                  <span className="block text-xs text-muted">{item.role}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
