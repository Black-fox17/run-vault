import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type {
  HTMLAttributes,
  TableHTMLAttributes,
  TdHTMLAttributes,
  ThHTMLAttributes,
} from "react";
import { cn } from "../lib/cn";

export interface TableProps extends TableHTMLAttributes<HTMLTableElement> {
  containerClassName?: string;
}

export function Table({
  containerClassName,
  className,
  children,
  ...rest
}: TableProps) {
  return (
    <div className={cn("w-full max-w-full overflow-x-auto", containerClassName)}>
      <table
        className={cn("w-full border-collapse text-left text-xs", className)}
        {...rest}
      >
        {children}
      </table>
    </div>
  );
}

export type TableHeaderProps = HTMLAttributes<HTMLTableSectionElement>;

export function TableHeader({
  className,
  children,
  ...rest
}: TableHeaderProps) {
  return (
    <thead
      className={cn(
        "border-b border-rv-border bg-rv-surface-subtle/60 text-[11px] font-medium uppercase tracking-wider text-rv-fg-muted",
        className
      )}
      {...rest}
    >
      {children}
    </thead>
  );
}

export type TableBodyProps = HTMLAttributes<HTMLTableSectionElement>;

export function TableBody({ className, children, ...rest }: TableBodyProps) {
  return (
    <tbody
      className={cn("divide-y divide-rv-border text-rv-fg-secondary", className)}
      {...rest}
    >
      {children}
    </tbody>
  );
}

export type TableRowProps = HTMLAttributes<HTMLTableRowElement>;

export function TableRow({ className, children, ...rest }: TableRowProps) {
  return (
    <tr
      className={cn(
        "transition-colors hover:bg-rv-surface-subtle/50",
        className
      )}
      {...rest}
    >
      {children}
    </tr>
  );
}

export type SortDirection = "asc" | "desc" | "none";

export interface TableHeadProps extends ThHTMLAttributes<HTMLTableCellElement> {
  align?: "left" | "right" | "center";
  sortDirection?: SortDirection;
  onSort?: () => void;
}

export function TableHead({
  align = "left",
  sortDirection,
  onSort,
  className,
  children,
  ...rest
}: TableHeadProps) {
  const ariaSort =
    sortDirection === "asc"
      ? "ascending"
      : sortDirection === "desc"
        ? "descending"
        : sortDirection === "none"
          ? "none"
          : undefined;

  return (
    <th
      scope="col"
      aria-sort={ariaSort}
      className={cn(
        "px-3.5 py-2.5 font-medium whitespace-nowrap",
        align === "right" && "text-right",
        align === "center" && "text-center",
        className
      )}
      {...rest}
    >
      {onSort ? (
        <button
          type="button"
          onClick={onSort}
          className={cn(
            "inline-flex items-center gap-1 uppercase tracking-wider transition-colors hover:text-rv-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-ring rounded",
            align === "right" && "flex-row-reverse"
          )}
        >
          <span>{children}</span>
          {sortDirection === "asc" ? (
            <ArrowUp className="h-3 w-3 shrink-0 text-rv-fg" aria-hidden="true" />
          ) : sortDirection === "desc" ? (
            <ArrowDown className="h-3 w-3 shrink-0 text-rv-fg" aria-hidden="true" />
          ) : (
            <ArrowUpDown className="h-3 w-3 shrink-0 opacity-50" aria-hidden="true" />
          )}
        </button>
      ) : (
        children
      )}
    </th>
  );
}

export interface TableCellProps extends TdHTMLAttributes<HTMLTableCellElement> {
  mono?: boolean;
  align?: "left" | "right" | "center";
}

export function TableCell({
  mono = false,
  align = "left",
  className,
  children,
  ...rest
}: TableCellProps) {
  return (
    <td
      className={cn(
        "px-3.5 py-2.5 align-middle",
        mono && "font-mono rv-tabular whitespace-nowrap",
        align === "right" && "text-right",
        align === "center" && "text-center",
        className
      )}
      {...rest}
    >
      {children}
    </td>
  );
}
