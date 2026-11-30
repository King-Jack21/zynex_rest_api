import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type BadgeTone = "neutral" | "blue" | "yellow" | "purple" | "green" | "red";

const toneClasses: Record<BadgeTone, string> = {
  neutral: "bg-neutral-100 text-ink border-line",
  blue: "bg-brand-soft text-brand border-brand/30",
  yellow: "bg-accent-yellow/20 text-ink border-accent-yellow/60",
  purple: "bg-accent-purple/10 text-accent-purple border-accent-purple/40",
  green: "bg-emerald-50 text-emerald-700 border-emerald-200",
  red: "bg-red-50 text-danger border-red-200",
};

const dotClasses: Record<BadgeTone, string> = {
  neutral: "bg-muted",
  blue: "bg-brand",
  yellow: "bg-accent-yellow",
  purple: "bg-accent-purple",
  green: "bg-success",
  red: "bg-danger",
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  dot?: boolean;
}

export function Badge({ tone = "neutral", dot = false, className, children, ...rest }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-xs font-medium",
        toneClasses[tone],
        className,
      )}
      {...rest}
    >
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", dotClasses[tone])} aria-hidden />}
      {children}
    </span>
  );
       }
