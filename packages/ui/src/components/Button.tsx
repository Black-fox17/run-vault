import { Loader2 } from "lucide-react";
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "../lib/cn";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger";

export type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-rv-accent text-rv-accent-fg border border-transparent hover:bg-rv-accent-hover shadow-[var(--rv-shadow-sm)]",
  secondary:
    "bg-rv-surface-subtle text-rv-fg border border-rv-border hover:bg-rv-surface-hover",
  outline:
    "bg-rv-surface text-rv-fg border border-rv-border hover:bg-rv-surface-subtle hover:border-rv-border-strong",
  ghost:
    "bg-transparent text-rv-fg-secondary border border-transparent hover:bg-rv-surface-subtle hover:text-rv-fg",
  danger:
    "bg-rv-danger text-white border border-transparent hover:opacity-90",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-7 px-2.5 text-xs gap-1.5 rounded-[var(--rv-radius-md,6px)]",
  md: "h-8 px-3 text-sm gap-1.5 rounded-[var(--rv-radius-md,6px)]",
  lg: "h-10 px-4 text-sm gap-2 rounded-[var(--rv-radius-md,6px)]",
  icon: "h-8 w-8 p-0 rounded-[var(--rv-radius-md,6px)]",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "outline",
      size = "md",
      loading = false,
      disabled = false,
      type = "button",
      leftIcon,
      rightIcon,
      className,
      children,
      ...rest
    },
    ref
  ) {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={cn(
          "inline-flex items-center justify-center font-medium transition-colors duration-150 select-none whitespace-nowrap",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-ring focus-visible:ring-offset-1 focus-visible:ring-offset-rv-bg",
          "disabled:pointer-events-none disabled:opacity-50",
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          className
        )}
        {...rest}
      >
        {loading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />
        ) : (
          leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>
        )}
        {children}
        {!loading && rightIcon && (
          <span className="inline-flex shrink-0">{rightIcon}</span>
        )}
      </button>
    );
  }
);
