import {
  forwardRef,
  type InputHTMLAttributes,
  type LabelHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";
import { cn } from "../lib/cn";

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
}

export function Label({
  required = false,
  className,
  children,
  ...rest
}: LabelProps) {
  return (
    <label
      className={cn(
        "block text-xs font-medium text-rv-fg-secondary",
        className
      )}
      {...rest}
    >
      {children}
      {required && (
        <span className="ml-0.5 text-rv-danger" aria-hidden="true">
          *
        </span>
      )}
    </label>
  );
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  leadingIcon?: ReactNode;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { leadingIcon, error, className, ...rest },
  ref
) {
  return (
    <div className="w-full">
      <div className="relative flex items-center">
        {leadingIcon && (
          <span
            className="pointer-events-none absolute left-2.5 inline-flex text-rv-fg-muted"
            aria-hidden="true"
          >
            {leadingIcon}
          </span>
        )}
        <input
          ref={ref}
          aria-invalid={error ? true : undefined}
          className={cn(
            "h-8 w-full rounded-md border bg-rv-surface px-2.5 text-sm text-rv-fg placeholder:text-rv-fg-muted",
            "transition-colors duration-150",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-ring focus-visible:border-rv-ring",
            "disabled:cursor-not-allowed disabled:opacity-50",
            leadingIcon && "pl-8",
            error
              ? "border-rv-danger focus-visible:ring-rv-danger"
              : "border-rv-border hover:border-rv-border-strong",
            className
          )}
          {...rest}
        />
      </div>
      {error && (
        <p role="alert" className="mt-1 text-xs text-rv-danger">
          {error}
        </p>
      )}
    </div>
  );
});

export interface SelectOption {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options: readonly SelectOption[];
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select({ options, error, className, ...rest }, ref) {
    return (
      <div className="w-full">
        <select
          ref={ref}
          aria-invalid={error ? true : undefined}
          className={cn(
            "h-8 w-full rounded-md border bg-rv-surface px-2.5 text-sm text-rv-fg",
            "transition-colors duration-150",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-ring focus-visible:border-rv-ring",
            "disabled:cursor-not-allowed disabled:opacity-50",
            error
              ? "border-rv-danger focus-visible:ring-rv-danger"
              : "border-rv-border hover:border-rv-border-strong",
            className
          )}
          {...rest}
        >
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </option>
          ))}
        </select>
        {error && (
          <p role="alert" className="mt-1 text-xs text-rv-danger">
            {error}
          </p>
        )}
      </div>
    );
  }
);
