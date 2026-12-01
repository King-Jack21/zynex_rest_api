// app/tempmail/layout.tsx
import type { ReactNode } from "react";
import { Navbar } from "@/components/public/navbar";
import { Footer } from "@/components/public/footer";

export default function TempMailLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
}
