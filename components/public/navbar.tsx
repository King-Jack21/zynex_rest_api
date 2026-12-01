// components/public/navbar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LayoutDashboard, Menu, X } from "lucide-react";
import { PUBLIC_NAV } from "@/config/constants";
import { cn } from "@/lib/utils";
import { SignInButton } from "./sign-in-button";

export function Navbar() {
  const pathname = usePathname();
  const { status } = useSession();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b-[3px] border-ink bg-white">
      <div className="container-shell flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2" aria-label="Zynex beranda">
          <img src="/logo-2.svg" alt="Zynex" className="h-6 w-auto" />
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Navigasi utama">
          {PUBLIC_NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative py-2 font-heading text-sm font-bold",
                  active ? "text-brand" : "text-ink hover:text-brand",
                )}
              >
                {item.label}
                <span
                  className={cn(
                    "absolute inset-x-0 bottom-0 h-[3px] bg-brand transition-transform duration-200",
                    active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                  )}
                />
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {status === "authenticated" ? (
            <Link href="/dashboard" className="btn-neo bg-white px-4 py-2.5 text-sm">
              <LayoutDashboard className="h-4 w-4" strokeWidth={2.5} aria-hidden />
              Dashboard
            </Link>
          ) : (
            <SignInButton />
          )}
        </div>

        <button
          type="button"
          className="rounded-sm border-2 border-ink bg-white p-2 shadow-neo-sm md:hidden"
          aria-label={drawerOpen ? "Tutup menu" : "Buka menu"}
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen((value) => !value)}
        >
          {drawerOpen ? <X className="h-5 w-5" strokeWidth={2.5} /> : <Menu className="h-5 w-5" strokeWidth={2.5} />}
        </button>
      </div>

      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Tutup menu dengan backdrop"
              className="fixed inset-0 z-40 bg-ink/40 md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
            />
            <motion.aside
              className="fixed left-0 top-0 z-50 flex h-full w-72 flex-col gap-2 border-r-[3px] border-ink bg-white p-6 md:hidden"
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ duration: 0.2 }}
            >
              <img src="/logo-2.svg" alt="Zynex" className="mb-6 h-6 w-auto" />
              {PUBLIC_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className="border-b border-line py-3 font-heading text-base font-bold"
                >
                  {item.label}
                </Link>
              ))}
              <div className="mt-6">
                {status === "authenticated" ? (
                  <Link href="/dashboard" onClick={() => setDrawerOpen(false)} className="btn-neo w-full bg-white px-4 py-3">
                    <LayoutDashboard className="h-4 w-4" aria-hidden />
                    Dashboard
                  </Link>
                ) : (
                  <SignInButton className="w-full" />
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
