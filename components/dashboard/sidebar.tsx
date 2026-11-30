"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  History,
  LayoutDashboard,
  Settings,
  X,
  type LucideIcon,
} from "lucide-react";
import { DASHBOARD_NAV } from "@/config/constants";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  "layout-dashboard": LayoutDashboard,
  "book-open": BookOpen,
  history: History,
  settings: Settings,
};

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1" aria-label="Navigasi dashboard">
      {DASHBOARD_NAV.map((item) => {
        const Icon = ICONS[item.icon] ?? LayoutDashboard;
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-md border-l-[3px] px-3 py-2 text-sm font-medium",
              active
                ? "border-brand bg-brand-soft text-brand"
                : "border-transparent text-muted hover:bg-white hover:text-ink",
            )}
          >
            <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            {item.title}
          </Link>
        );
      })}
    </nav>
  );
}

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-white md:flex">
      <div className="flex h-16 items-center gap-2 border-b border-line px-4">
        <img src="/logo-1.svg" alt="" className="h-7 w-7" />
        <span className="font-display text-base font-black tracking-tight">Zynex</span>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        <NavList />
      </div>
      <div className="border-t border-line p-4 text-xs text-muted">
        Gateway v1 · Upstash Redis
      </div>
    </aside>
  );
}

export function MobileSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            type="button"
            aria-label="Tutup menu navigasi"
            className="fixed inset-0 z-40 bg-ink/40 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-line bg-white md:hidden"
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex h-16 items-center justify-between border-b border-line px-4">
              <div className="flex items-center gap-2">
                <img src="/logo-1.svg" alt="" className="h-7 w-7" />
                <span className="font-display text-base font-black">Zynex</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup menu"
                className="rounded-md p-1.5 text-muted hover:bg-canvas"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 p-3">
              <NavList onNavigate={onClose} />
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
