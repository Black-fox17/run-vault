import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface BreadcrumbItem {
  readonly label: string;
  readonly href?: string;
  readonly onClick?: () => void;
}

export interface BreadcrumbsProps {
  items: readonly BreadcrumbItem[];
  renderLink?: (item: BreadcrumbItem) => ReactNode;
  className?: string | undefined;
}

export function Breadcrumbs({
  items,
  renderLink,
  className,
}: BreadcrumbsProps) {
  if (items.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className={cn("min-w-0", className)}>
      <ol className="flex flex-wrap items-center gap-1.5 text-xs text-rv-fg-muted">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li
              key={`${item.label}-${idx}`}
              className="flex min-w-0 items-center gap-1.5"
            >
              {idx > 0 && (
                <ChevronRight
                  className="h-3.5 w-3.5 shrink-0 text-rv-border-strong"
                  aria-hidden="true"
                />
              )}
              {isLast ? (
                <span
                  aria-current="page"
                  className="truncate font-medium text-rv-fg"
                >
                  {item.label}
                </span>
              ) : renderLink ? (
                renderLink(item)
              ) : item.href ? (
                <a
                  href={item.href}
                  className="truncate transition-colors hover:text-rv-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-ring rounded"
                >
                  {item.label}
                </a>
              ) : item.onClick ? (
                <button
                  type="button"
                  onClick={item.onClick}
                  className="truncate transition-colors hover:text-rv-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-ring rounded"
                >
                  {item.label}
                </button>
              ) : (
                <span className="truncate">{item.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
