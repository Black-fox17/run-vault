import type { HTMLAttributes } from "react";
import { cn } from "../lib/cn";

export type BadgeVariant =
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "danger"
  | "outline";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  mono?: boolean;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral:
    "bg-rv-neutral-subtle text-rv-neutral border border-rv-neutral-border",
  info: "bg-rv-info-subtle text-rv-info border border-rv-info-border",
  success:
    "bg-rv-success-subtle text-rv-success border border-rv-success-border",
  warning:
    "bg-rv-warning-subtle text-rv-warning border border-rv-warning-border",
  danger: "bg-rv-danger-subtle text-rv-danger border border-rv-danger-border",
  outline: "bg-transparent text-rv-fg-secondary border border-rv-border",
};

export function Badge({
  variant = "neutral",
  mono = false,
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium leading-4 whitespace-nowrap",
        mono && "font-mono rv-tabular",
        VARIANT_CLASSES[variant],
        className
      )}
      {...rest}
    >
      {children}
    </span>
  );
}
