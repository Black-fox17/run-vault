import { Database, Settings } from "lucide-react";
import { Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { defaultDemoProvider } from "./data/demoProvider";
import type { DashboardDataProvider } from "./data/repository";
import { ExperimentDetailPage } from "./pages/ExperimentDetailPage";
import { ExperimentsPage } from "./pages/ExperimentsPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { OverviewPage } from "./pages/OverviewPage";
import { RunComparisonPage } from "./pages/RunComparisonPage";
import { RunDetailPage } from "./pages/RunDetailPage";
import { RunsPage } from "./pages/RunsPage";
import { SectionPlaceholderPage } from "./pages/SectionPlaceholderPage";

export interface AppProps {
  provider?: DashboardDataProvider;
}

export function App({ provider = defaultDemoProvider }: AppProps) {
  return (
    <ErrorBoundary fallbackTitle="Dashboard rendering error">
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<OverviewPage provider={provider} />} />
          <Route
            path="experiments"
            element={<ExperimentsPage provider={provider} />}
          />
          <Route
            path="experiments/:experimentId"
            element={<ExperimentDetailPage provider={provider} />}
          />
          <Route
            path="experiments/:experimentId/compare"
            element={<RunComparisonPage provider={provider} />}
          />
          <Route path="runs" element={<RunsPage provider={provider} />} />
          <Route
            path="runs/:runId"
            element={<RunDetailPage provider={provider} />}
          />
          <Route
            path="checkpoints"
            element={
              <SectionPlaceholderPage
                title="Checkpoints"
                description="Audit persisted model checkpoints, SHA-256 integrity proofs, and fallback recovery events."
                plannedPhase="Phase 5.3"
                icon={<Database className="h-4 w-4" />}
                plannedCapabilities={[
                  "Commit sequence timeline & SHA-256 verification log",
                  "Direct-to-storage provider filtering (Local FS, Google Drive)",
                  "Fallback recovery audit trail",
                  "Artifact size breakdown and retention visibility",
                ]}
              />
            }
          />
          <Route
            path="settings"
            element={
              <SectionPlaceholderPage
                title="Settings"
                description="Configure local workspace display preferences and storage diagnostics."
                plannedPhase="Phase 5.3"
                icon={<Settings className="h-4 w-4" />}
                plannedCapabilities={[
                  "Theme & density preferences",
                  "Local SQLite workspace path diagnostics",
                  "Storage provider capability overview",
                  "Data source connection settings (Phase 6+)",
                ]}
              />
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </ErrorBoundary>
  );
}
