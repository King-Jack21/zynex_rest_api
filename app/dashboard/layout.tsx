// app/dashboard/layout.tsx
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getProfile } from "@/lib/redis";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Topbar } from "@/components/dashboard/topbar";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.user?.email) redirect("/?signin=1");
  const profile = await getProfile(session.user.email);
  if (!profile) redirect("/?signin=1");

  return (
    // Hapus bg-canvas biar grid body kelihatan
    <div className="min-h-screen">
      <Sidebar />
      <div className="md:pl-60">
        <Topbar
          notifications={[]}
          userName={profile.name}
          userEmail={profile.email}
          role={profile.role}
        />
        <main className="p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
