import type { HTMLAttributes } from "react";
import { cn } from "../lib/cn";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: "none" | "sm" | "md";
}

export function Card({
  padding = "none",
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={cn(
        "min-w-0 max-w-full rounded-lg border border-rv-border bg-rv-surface text-rv-fg shadow-[var(--rv-shadow-sm)]",
        padding === "sm" && "p-3",
        padding === "md" && "p-4",
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export type CardHeaderProps = HTMLAttributes<HTMLDivElement>;

export function CardHeader({ className, children, ...rest }: CardHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-start justify-between gap-3 border-b border-rv-border px-4 py-3",
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export type CardTitleProps = HTMLAttributes<HTMLHeadingElement>;

export function CardTitle({ className, children, ...rest }: CardTitleProps) {
  return (
    <h3
      className={cn(
        "text-sm font-semibold tracking-tight text-rv-fg",
        className
      )}
      {...rest}
    >
      {children}
    </h3>
  );
}

export type CardDescriptionProps = HTMLAttributes<HTMLParagraphElement>;

export function CardDescription({
  className,
  children,
  ...rest
}: CardDescriptionProps) {
  return (
    <p className={cn("mt-0.5 text-xs text-rv-fg-muted", className)} {...rest}>
      {children}
    </p>
  );
}

export type CardContentProps = HTMLAttributes<HTMLDivElement>;

export function CardContent({
  className,
  children,
  ...rest
}: CardContentProps) {
  return (
    <div className={cn("p-4", className)} {...rest}>
      {children}
    </div>
  );
}

export type CardFooterProps = HTMLAttributes<HTMLDivElement>;

export function CardFooter({ className, children, ...rest }: CardFooterProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-2 border-t border-rv-border px-4 py-2.5 text-xs text-rv-fg-muted",
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
