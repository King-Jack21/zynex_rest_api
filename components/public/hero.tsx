// components/public/hero.tsx
"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, BookOpen, Mail } from "lucide-react";

const sampleResponse = `{
  "creator": "@neoxr.js",
  "status": true,
  "data": {
    "surah": 1,
    "name": "Al-Fatihah",
    "ayah": 7
  }
}`;

export function Hero() {
  return (
    <section className="relative overflow-hidden py-16 md:py-24 lg:py-28" aria-labelledby="hero-title">
      <div className="container-shell grid gap-12 lg:grid-cols-12 lg:gap-8">
        <motion.div
          className="lg:col-span-7"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        >
          <p className="inline-block border-2 border-ink bg-accent-yellow px-3 py-1 font-heading text-xs font-bold uppercase tracking-widest shadow-neo-sm">
            REST API Gateway · Tanpa Ribet
          </p>
          <h1
            id="hero-title"
            className="mt-6 font-display text-4xl font-black leading-[1.02] tracking-tight md:text-6xl lg:text-7xl"
          >
            API INSTAN
            <br />
            UNTUK <span className="bg-brand px-2 text-white">BOT</span> KAMU.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted md:text-lg">
            Satu API key untuk ratusan endpoint AI, downloader, converter, dan tools.
            Cocok untuk bot WhatsApp, Telegram, dan Discord — tinggal pasang, langsung jalan.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link href="/pricing" className="btn-neo bg-accent-yellow px-6 py-3">
              Mulai Sekarang
              <ArrowRight className="h-4 w-4" strokeWidth={2.5} aria-hidden />
            </Link>
            <Link href="/tempmail" className="btn-neo bg-accent-purple px-6 py-3 text-white">
              <Mail className="h-4 w-4" strokeWidth={2.5} aria-hidden />
              Temp Mail
            </Link>
            <Link href="/dashboard/api-docs" className="btn-neo bg-white px-6 py-3">
              <BookOpen className="h-4 w-4" strokeWidth={2.5} aria-hidden />
              Lihat Endpoint
            </Link>
          </div>
          <p className="mt-6 font-mono text-xs text-muted">
            GET /api/v1/&lt;category&gt;/&lt;endpoint&gt;?params — header: x-api-key
          </p>
        </motion.div>

        <motion.div
          className="lg:col-span-5"
          initial={{ opacity: 0, y: 24, rotate: 2 }}
          animate={{ opacity: 1, y: 0, rotate: 2 }}
          transition={{ duration: 0.55, delay: 0.12, ease: "easeOut" }}
        >
          <div className="card-neo bg-ink text-white shadow-neo-purple">
            <div className="flex items-center gap-2 border-b border-white/15 px-4 py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-danger" aria-hidden />
              <span className="h-2.5 w-2.5 rounded-full bg-accent-yellow" aria-hidden />
              <span className="h-2.5 w-2.5 rounded-full bg-success" aria-hidden />
              <span className="ml-2 font-mono text-xs text-white/60">request — quran?surah=1&verse=1</span>
            </div>
            <pre className="overflow-x-auto p-5 font-mono text-xs leading-relaxed text-emerald-300">{sampleResponse}</pre>
            <div className="flex items-center justify-between border-t border-white/15 px-4 py-2.5 font-mono text-[11px] text-white/60">
              <span>200 OK · 184ms</span>
              <span>quota -1</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
