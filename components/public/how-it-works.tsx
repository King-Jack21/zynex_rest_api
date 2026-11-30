import { KeyRound, Package, UploadCloud, Play } from "lucide-react";

const steps = [
  {
    no: "1",
    title: "Masuk dengan Google",
    desc: "Klik Masuk, autentikasi Google, dan API key zynex_api_xxxx langsung terbit otomatis.",
    icon: KeyRound,
  },
  {
    no: "2",
    title: "Pilih Paket",
    desc: "Bandingkan jumlah request dan durasi masa aktif di halaman harga.",
    icon: Package,
  },
  {
    no: "3",
    title: "Unggah Bukti QRIS",
    desc: "Upload foto bukti pembayaran; transaksi menunggu approval owner maksimal 24 jam.",
    icon: UploadCloud,
  },
  {
    no: "4",
    title: "Pakai Endpoint",
    desc: "Kirim request dengan header x-api-key; kuota terpotong hanya saat respons berhasil.",
    icon: Play,
  },
];

export function HowItWorks() {
  return (
    <section id="cara-kerja" className="bg-canvas py-16 md:py-24" aria-labelledby="how-title">
      <div className="container-shell">
        <p className="font-heading text-xs font-bold uppercase tracking-widest text-brand">Cara kerja</p>
        <h2 id="how-title" className="mt-3 font-display text-3xl font-black tracking-tight md:text-5xl">
          Empat langkah, langsung jalan.
        </h2>
        <div className="relative mt-14 grid gap-8 md:grid-cols-4 md:gap-6">
          <div className="absolute left-8 right-8 top-7 hidden border-t-2 border-dashed border-ink/30 md:block" aria-hidden />
          {steps.map((step, index) => (
            <article
              key={step.no}
              className={`card-neo relative p-6 ${index % 2 === 1 ? "md:mt-10" : ""}`}
            >
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center border-2 border-ink bg-accent-yellow">
                  <step.icon className="h-5 w-5" strokeWidth={2.5} aria-hidden />
                </span>
                <span className="font-display text-3xl font-black text-brand/20">{step.no}</span>
              </div>
              <h3 className="mt-5 font-heading text-lg font-bold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
