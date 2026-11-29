import { Breadcrumbs, type BreadcrumbItem } from "@runvault/ui";
import { Link } from "react-router-dom";

export interface RouterBreadcrumbsProps {
  items: readonly BreadcrumbItem[];
  className?: string;
}

export function RouterBreadcrumbs({ items, className }: RouterBreadcrumbsProps) {
  return (
    <Breadcrumbs
      items={items}
      className={className}
      renderLink={(item) =>
        item.href ? (
          <Link
            to={item.href}
            className="truncate transition-colors hover:text-rv-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-ring rounded"
          >
            {item.label}
          </Link>
        ) : (
          <span className="truncate">{item.label}</span>
        )
      }
    />
  );
}
