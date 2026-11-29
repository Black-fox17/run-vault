import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/cn";

export interface NavItemProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  icon: ReactNode;
  label: string;
  active?: boolean;
  collapsed?: boolean;
  badge?: string | number;
}

export function NavItem({
  icon,
  label,
  active = false,
  collapsed = false,
  badge,
  className,
  ...rest
}: NavItemProps) {
  return (
    <a
      aria-current={active ? "page" : undefined}
      title={collapsed ? label : undefined}
      className={cn(
        "group flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors duration-150",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-ring",
        active
          ? "bg-rv-surface-subtle text-rv-fg"
          : "text-rv-fg-muted hover:bg-rv-surface-subtle/70 hover:text-rv-fg",
        collapsed && "justify-center px-2",
        className
      )}
      {...rest}
    >
      <span
        className={cn(
          "inline-flex shrink-0",
          active
            ? "text-rv-fg"
            : "text-rv-fg-muted group-hover:text-rv-fg"
        )}
        aria-hidden="true"
      >
        {icon}
      </span>
      {!collapsed && (
        <>
          <span className="flex-1 truncate">{label}</span>
          {badge !== undefined && (
            <span className="rounded bg-rv-surface border border-rv-border px-1.5 py-0.5 font-mono text-[10px] rv-tabular text-rv-fg-muted">
              {badge}
            </span>
          )}
        </>
      )}
    </a>
  );
}
