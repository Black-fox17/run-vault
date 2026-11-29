import { Badge, Button, Card, EmptyState } from "@runvault/ui";
import { ArrowLeft, Layers } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { DemoBanner } from "../components/DemoBanner";
import { PageContainer, PageHeader } from "../components/PageLayout";

export interface SectionPlaceholderPageProps {
  title: string;
  description: string;
  plannedPhase: string;
  plannedCapabilities: readonly string[];
  icon?: ReactNode;
}

export function SectionPlaceholderPage({
  title,
  description,
  plannedPhase,
  plannedCapabilities,
  icon,
}: SectionPlaceholderPageProps) {
  return (
    <PageContainer>
      <PageHeader
        title={title}
        description={description}
        badge={
          <Badge variant="neutral" mono>
            {plannedPhase}
          </Badge>
        }
        actions={
          <Link to="/">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
            >
              Back to Overview
            </Button>
          </Link>
        }
      />

      <DemoBanner />

      <Card padding="md">
        <EmptyState
          icon={icon ?? <Layers className="h-4 w-4" />}
          title={`${title} view scheduled for ${plannedPhase}`}
          description="This navigation route is established as part of the Phase 5.1 dashboard foundation. Detailed views and interactions will be implemented in subsequent Phase 5 stages."
        />

        <div className="mt-4 border-t border-rv-border pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-rv-fg-muted">
            Planned Capabilities
          </h3>
          <ul className="mt-2 grid grid-cols-1 gap-1.5 text-xs text-rv-fg-secondary sm:grid-cols-2">
            {plannedCapabilities.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-rv-border-strong shrink-0"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </PageContainer>
  );
}
