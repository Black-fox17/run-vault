import { Badge } from "@runvault/ui";
import { Info } from "lucide-react";

export function DemoBanner() {
  return (
    <div
      role="note"
      aria-label="Demo mode notice"
      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rv-warning-border bg-rv-warning-subtle/70 px-3.5 py-2 text-xs text-rv-fg"
    >
      <div className="flex items-center gap-2">
        <Info className="h-3.5 w-3.5 shrink-0 text-rv-warning" aria-hidden="true" />
        <span className="font-medium">Demo Workspace</span>
        <span className="text-rv-fg-secondary">
          Showing representative local &amp; Google Drive ML training fixtures. No hosted API or live account is connected.
        </span>
      </div>
      <Badge variant="warning" mono>
        DEMO DATA
      </Badge>
    </div>
  );
}
