import { Loader2 } from "lucide-react";
import type { HTMLAttributes } from "react";
import { cn } from "../lib/cn";

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  rounded?: "sm" | "md" | "lg" | "full";
}

export function Skeleton({
  rounded = "md",
  className,
  ...rest
}: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse bg-rv-surface-subtle",
        rounded === "sm" && "rounded-sm",
        rounded === "md" && "rounded-md",
        rounded === "lg" && "rounded-lg",
        rounded === "full" && "rounded-full",
        className
      )}
      {...rest}
    />
  );
}

export interface LoadingStateProps {
  label?: string;
  compact?: boolean;
  className?: string | undefined;
}

export function LoadingState({
  label = "Loading data…",
  compact = false,
  className,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-2 text-rv-fg-muted",
        compact ? "py-6" : "py-12",
        className
      )}
    >
      <Loader2 className="h-5 w-5 animate-spin text-rv-fg-muted" aria-hidden="true" />
      <span className="text-xs font-medium">{label}</span>
    </div>
  );
}
