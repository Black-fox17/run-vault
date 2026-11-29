import { Badge } from "@runvault/ui";
import { Info } from "lucide-react";

export function DemoBanner() {
  return (
    <div
      role="note"
      aria-label="Demo mode notice"
      className="flex flex-col gap-2 rounded-lg border border-rv-warning-border bg-rv-warning-subtle/70 px-3.5 py-2.5 text-xs text-rv-fg sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-2 min-w-0">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rv-warning" aria-hidden="true" />
        <p className="min-w-0 leading-relaxed text-rv-fg-secondary">
          <span className="font-medium text-rv-fg">Demo Workspace:</span>{" "}
          Showing representative local &amp; Google Drive ML training fixtures. No hosted API or live account is connected.
        </p>
      </div>
      <Badge variant="warning" mono className="self-start sm:self-center shrink-0">
        DEMO DATA
      </Badge>
    </div>
  );
}
