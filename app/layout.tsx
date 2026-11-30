// app/layout.tsx
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SITE } from "@/config/constants";
import { env } from "@/lib/env";
import { Providers } from "@/components/providers";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  title: {
    default: `${SITE.name} — ${SITE.tagline}`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  keywords: ["REST API", "bot WhatsApp", "bot Telegram", "bot Discord", "downloader", "Zynex", "Neoxr"],
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: SITE.name,
    title: SITE.tagline,
    description: SITE.description,
    url: env.NEXT_PUBLIC_SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.tagline,
    description: SITE.description,
  },
  icons: { icon: "/favicon.ico" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className="font-system">
      <head>
        <style
          dangerouslySetInnerHTML={{
            __html: `
              :root {
                --font-space-grotesk: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
                --font-inter: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
                --font-jetbrains-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
              }
            `,
          }}
        />
      </head>
      <body className="min-h-screen bg-paper font-sans text-ink antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
