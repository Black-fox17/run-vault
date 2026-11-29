import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  compact?: boolean;
  className?: string | undefined;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  compact = false,
  className,
}: EmptyStateProps) {
  return (
    <div
      role="status"
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-dashed border-rv-border bg-rv-surface-subtle/50 text-center",
        compact ? "px-4 py-6" : "px-6 py-10",
        className
      )}
    >
      {icon && (
        <div
          className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-md border border-rv-border bg-rv-surface text-rv-fg-muted"
          aria-hidden="true"
        >
          {icon}
        </div>
      )}
      <h4 className="text-sm font-medium text-rv-fg">{title}</h4>
      {description && (
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-rv-fg-muted">
          {description}
        </p>
      )}
      {action && <div className="mt-3.5">{action}</div>}
    </div>
  );
}
