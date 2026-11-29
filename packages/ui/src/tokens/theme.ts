/**
 * Design tokens, domain status types, and lifecycle helpers for @runvault/ui.
 */

export const UI_PACKAGE_VERSION = "0.1.0" as const;

/**
 * Run lifecycle statuses.
 * Supports both canonical Python SDK states (finished, terminated)
 * and UI aliases (completed, aborted) for backwards compatibility.
 */
export type RunStatus =
  | "initializing"
  | "running"
  | "finished"
  | "completed"
  | "failed"
  | "terminated"
  | "aborted";

export type StorageHealthStatus =
  | "connected"
  | "degraded"
  | "offline"
  | "unconfigured";

export type CheckpointIntegrityStatus =
  | "verified"
  | "pending"
  | "fallback"
  | "corrupted";

export interface MetricPoint {
  readonly step: number;
  readonly value: number;
  readonly timestamp: number;
}

export interface MetricSeries {
  readonly id: string;
  readonly label: string;
  readonly color?: string;
  readonly unit?: string;
  readonly points: readonly MetricPoint[];
}

export type ThemeMode = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

export const THEME_TOKENS = {
  colors: {
    status: {
      initializing: "#64748b",
      running: "#2563eb",
      finished: "#16a34a",
      completed: "#16a34a",
      failed: "#dc2626",
      terminated: "#d97706",
      aborted: "#d97706",
    },
    chart: [
      "#2563eb",
      "#0d9488",
      "#d97706",
      "#7c3aed",
      "#dc2626",
      "#475569",
    ] as const,
  },
  radii: {
    sm: "4px",
    md: "6px",
    lg: "8px",
    full: "9999px",
  },
  spacing: {
    xs: "4px",
    sm: "8px",
    md: "12px",
    lg: "16px",
    xl: "24px",
  },
  breakpoints: {
    sm: "640px",
    md: "768px",
    lg: "1024px",
    xl: "1280px",
  },
} as const;

export function isActiveRunStatus(status: RunStatus): boolean {
  return status === "initializing" || status === "running";
}

export function isTerminalRunStatus(status: RunStatus): boolean {
  return !isActiveRunStatus(status);
}

export function formatRunStatusLabel(status: RunStatus): string {
  switch (status) {
    case "initializing":
      return "Initializing";
    case "running":
      return "Running";
    case "finished":
      return "Finished";
    case "completed":
      return "Completed";
    case "failed":
      return "Failed";
    case "terminated":
      return "Terminated";
    case "aborted":
      return "Aborted";
  }
}
