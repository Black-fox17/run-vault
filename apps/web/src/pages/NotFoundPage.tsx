import { Button, EmptyState } from "@runvault/ui";
import { ArrowLeft, Compass } from "lucide-react";
import { Link } from "react-router-dom";
import { PageContainer } from "../components/PageLayout";

export function NotFoundPage() {
  return (
    <PageContainer>
      <div className="flex min-h-[60vh] items-center justify-center">
        <EmptyState
          icon={<Compass className="h-4 w-4" />}
          title="Page not found"
          description="The requested dashboard route does not exist. Return to the Overview page to inspect experiments, runs, and checkpoints."
          action={
            <Link to="/">
              <Button
                variant="primary"
                size="sm"
                leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
              >
                Return to Overview
              </Button>
            </Link>
          }
        />
      </div>
    </PageContainer>
  );
}
