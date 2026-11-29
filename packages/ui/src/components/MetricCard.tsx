import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { Card } from "./Card";

export type MetricTrend = "positive" | "negative" | "neutral";

export interface MetricCardProps {
  label: string;
  value: string | number;
  delta?: string;
  trend?: MetricTrend;
  subtitle?: string;
  icon?: ReactNode;
  className?: string;
}

const TREND_CLASSES: Record<MetricTrend, string> = {
  positive: "text-rv-success",
  negative: "text-rv-danger",
  neutral: "text-rv-fg-muted",
};

export function MetricCard({
  label,
  value,
  delta,
  trend = "neutral",
  subtitle,
  icon,
  className,
}: MetricCardProps) {
  return (
    <Card padding="md" className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-rv-fg-muted">{label}</span>
        {icon && (
          <span className="text-rv-fg-muted" aria-hidden="true">
            {icon}
          </span>
        )}
      </div>

      <div className="flex items-baseline gap-2">
        <span className="font-mono text-2xl font-semibold tracking-tight rv-tabular text-rv-fg">
          {value}
        </span>
        {delta && (
          <span
            className={cn(
              "font-mono text-xs font-medium rv-tabular",
              TREND_CLASSES[trend]
            )}
          >
            {delta}
          </span>
        )}
      </div>

      {subtitle && (
        <span className="text-xs text-rv-fg-muted">{subtitle}</span>
      )}
    </Card>
  );
}
