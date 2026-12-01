// components/dashboard/topbar.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Bell,
  ChevronRight,
  History,
  LogOut,
  Menu,
  ReceiptText,
  Search,
  Settings,
  ShieldCheck,
  Info,
} from "lucide-react";
import { Dropdown, DropdownItem } from "@/components/ui/dropdown";
import { Tooltip } from "@/components/ui/tooltip";
import { MobileSidebar } from "./sidebar";
import { timeAgo } from "@/lib/utils";
import type { NotificationItem } from "@/types";

const CRUMBS: Array<{ href: string; label: string }> = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/api-docs", label: "API Docs" },
  { href: "/dashboard/history", label: "Riwayat" },
  { href: "/dashboard/settings", label: "Pengaturan" },
];

const NOTIFICATION_ICON = {
  payment: ReceiptText,
  system: Info,
  security: ShieldCheck,
} as const;

interface TopbarProps {
  notifications: NotificationItem[];
  userName?: string | null;
  userEmail?: string | null;
  role: "owner" | "user";
}

export function Topbar({ notifications, userName, userEmail, role }: TopbarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState("");

  const current = CRUMBS.find((crumb) => crumb.href === pathname);
  const unread = notifications.filter((item) => !readIds.has(item.id)).length;
  const initials = (userName ?? userEmail ?? "U")
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <>
      <MobileSidebar open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b-2 border-ink bg-white/90 backdrop-blur-md px-4 md:px-8">
        <button
          type="button"
          className="rounded-md border-2 border-transparent p-2 text-muted hover:border-ink hover:bg-white hover:text-ink hover:shadow-neo-sm md:hidden"
          aria-label="Buka menu navigasi"
          onClick={() => setDrawerOpen(true)}
        >
          <Menu className="h-5 w-5" strokeWidth={2.5} />
        </button>

        <nav className="hidden items-center gap-1.5 text-sm text-muted sm:flex" aria-label="Breadcrumb">
          <Link href="/dashboard" className="font-bold hover:text-brand">Dashboard</Link>
          {current && (
            <>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden />
              <span className="font-bold text-ink bg-accent-yellow px-1.5 py-0.5 border border-ink">{current.label}</span>
            </>
          )}
        </nav>

        <form
          className="ml-auto hidden w-64 items-center md:flex"
          onSubmit={(event) => {
            event.preventDefault();
            router.push(`/dashboard/api-docs${query ? `?q=${encodeURIComponent(query)}` : ""}`);
          }}
        >
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              type="search"
              placeholder="Cari endpoint…"
              aria-label="Cari endpoint"
              className="w-full border-2 border-ink bg-white py-1.5 pl-8 pr-12 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand"
            />
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded-none border-2 border-ink bg-canvas px-1.5 font-mono text-[10px] font-bold text-ink">
              ⌘K
            </kbd>
          </div>
        </form>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <Dropdown
            trigger={
              <Tooltip label="Notifikasi">
                <button type="button" className="relative rounded-md border-2 border-transparent p-2 text-muted hover:border-ink hover:bg-white hover:text-ink hover:shadow-neo-sm" aria-label="Buka notifikasi">
                  <Bell className="h-5 w-5" strokeWidth={2.5} />
                  {unread > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center border-2 border-ink bg-danger text-[10px] font-bold text-white shadow-neo-sm">
                      {unread}
                    </span>
                  )}
                </button>
              </Tooltip>
            }
            panelClassName="w-80 border-2 border-ink shadow-neo bg-white"
          >
            {(close) => (
              <div>
                <div className="flex items-center justify-between border-b-2 border-ink bg-canvas px-3.5 py-2.5">
                  <span className="font-heading font-bold uppercase">Notifikasi</span>
                  <button
                    type="button"
                    className="text-xs font-bold text-brand hover:underline"
                    onClick={() => {
                      setReadIds(new Set(notifications.map((item) => item.id)));
                      close();
                    }}
                  >
                    Tandai dibaca
                  </button>
                </div>
                {notifications.length === 0 ? (
                  <div className="px-3.5 py-8 text-center text-xs font-medium text-muted">
                    Belum ada notifikasi. Status pembayaran dan sistem akan muncul di sini.
                  </div>
                ) : (
                  <ul className="max-h-72 overflow-y-auto">
                    {notifications.map((item) => {
                      const Icon = NOTIFICATION_ICON[item.icon];
                      const unreadItem = !readIds.has(item.id);
                      return (
                        <li key={item.id} className="flex gap-2.5 border-b-2 border-ink px-3.5 py-2.5">
                          <Icon className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-ink">{item.title}</p>
                            <p className="text-xs text-muted">{item.body}</p>
                            <p className="mt-0.5 text-[11px] font-medium text-muted">
                              {timeAgo(item.createdAt)}
                              {unreadItem && <span className="ml-1.5 inline-block h-2 w-2 border border-ink bg-brand" />}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </Dropdown>

          <Dropdown
            trigger={
              <button
                type="button"
                className="ml-1 flex items-center gap-2 rounded-md border-2 border-transparent p-1.5 hover:border-ink hover:bg-white hover:shadow-neo-sm"
                aria-label="Buka menu akun"
              >
                <span className="flex h-8 w-8 items-center justify-center border-2 border-ink bg-accent-purple text-xs font-black text-white shadow-neo-sm">
                  {initials}
                </span>
              </button>
            }
            panelClassName="border-2 border-ink shadow-neo bg-white"
          >
            {(close) => (
              <div>
                <div className="border-b-2 border-ink bg-canvas px-3.5 py-3">
                  <p className="text-sm font-bold">{userName ?? "Pengguna"}</p>
                  <p className="truncate text-xs text-muted">{userEmail}</p>
                  {role === "owner" && <span className="badge-neo mt-2 bg-accent-yellow text-[10px]">OWNER</span>}
                </div>
                <div className="py-1">
                  <DropdownItem href="/dashboard/settings" icon={<Settings className="h-4 w-4" />} label="Pengaturan" onClick={close} />
                  <DropdownItem href="/dashboard/history" icon={<History className="h-4 w-4" />} label="Riwayat Transaksi" onClick={close} />
                  <DropdownItem
                    icon={<LogOut className="h-4 w-4" />}
                    label="Keluar"
                    danger
                    onClick={() => signOut({ callbackUrl: "/" })}
                  />
                </div>
              </div>
            )}
          </Dropdown>
        </div>
      </header>
    </>
  );
}
