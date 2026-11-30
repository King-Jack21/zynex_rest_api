import type { Metadata } from "next";
import { Hero } from "@/components/public/hero";
import { Marquee } from "@/components/public/marquee";
import { Features } from "@/components/public/features";
import { HowItWorks } from "@/components/public/how-it-works";
import { Stats } from "@/components/public/stats";
import { Testimonials } from "@/components/public/testimonials";
import { CtaSection } from "@/components/public/cta";
import { SITE } from "@/config/constants";

export const metadata: Metadata = {
  title: "API Instan untuk Bot Kamu",
  description: SITE.description,
  openGraph: {
    title: SITE.tagline,
    description: SITE.description,
    type: "website",
  },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <Marquee />
      <Features />
      <HowItWorks />
      <Stats />
      <Testimonials />
      <CtaSection />
    </>
  );
}
