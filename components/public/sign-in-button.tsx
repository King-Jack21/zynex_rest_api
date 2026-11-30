"use client";

import { signIn } from "next-auth/react";
import { cn } from "@/lib/utils";

interface SignInButtonProps {
  label?: string;
  className?: string;
}

export function SignInButton({ label = "Masuk / Daftar", className }: SignInButtonProps) {
  return (
    <button
      type="button"
      onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
      className={cn(
        "btn-neo bg-brand px-4 py-2.5 text-sm text-white",
        className,
      )}
    >
      {label}
    </button>
  );
}
