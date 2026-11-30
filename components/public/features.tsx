import { Bot, Gauge, KeyRound, LineChart, ReceiptText, ShieldCheck } from "lucide-react";

const features = [
  {
    no: "01",
    title: "Satu API Key",
    desc: "Daftar dengan Google, key zynex_api_xxxx langsung terbit untuk seluruh endpoint.",
    icon: KeyRound,
    bg: "bg-white",
  },
  {
    no: "02",
    title: "Kuota Terukur",
    desc: "Request berhasil memotong 1 kuota; saldo tersimpan dan terpantau di dashboard.",
    icon: Gauge,
    bg: "bg-accent-yellow/20",
  },
  {
    no: "03",
    title: "Master Key Aman",
    desc: "Kunci upstream tidak pernah tampil di client; semua trafik melewati gateway privat.",
    icon: ShieldCheck,
    bg: "bg-brand-soft",
  },
  {
    no: "04",
    title: "Ratusan Endpoint",
    desc: "AI, downloader, converter, hiburan, keagamaan, dan tools teknis dalam satu portal.",
    icon: Bot,
    bg: "bg-brand-soft",
  },
  {
    no: "05",
    title: "Approval Telegram",
    desc: "Bukti pembayaran diteruskan ke owner dengan tombol Setujui dan Tolak.",
    icon: ReceiptText,
    bg: "bg-accent-yellow/20",
  },
  {
    no: "06",
    title: "Log & Analitik",
    desc: "Riwayat request, latensi, dan status upstream terekam per pengguna.",
    icon: LineChart,
    bg: "bg-white",
  },
];

export function Features() {
  return (
    <section id="fitur" className="py-16 md:py-24" aria-labelledby="features-title">
      <div className="container-shell">
        <p className="font-heading text-xs font-bold uppercase tracking-widest text-brand">Fitur unggulan</p>
        <h2 id="features-title" className="mt-3 max-w-2xl font-display text-3xl font-black tracking-tight md:text-5xl">
          Dibangun untuk produksi, bukan demo.
        </h2>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {features.map((feature) => (
            <article
              key={feature.no}
              className={`card-neo group p-6 transition-transform duration-200 hover:-rotate-1 hover:shadow-neo-lg ${feature.bg}`}
            >
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center border-2 border-ink bg-white">
                  <feature.icon className="h-5 w-5" strokeWidth={2.5} aria-hidden />
                </span>
                <span className="font-mono text-sm font-bold text-muted">{feature.no}</span>
              </div>
              <h3 className="mt-5 font-heading text-lg font-bold">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{feature.desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
