import { Activity, Database, FlaskConical, Settings } from "lucide-react";
import { Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { defaultDemoProvider } from "./data/demoProvider";
import type { DashboardDataProvider } from "./data/repository";
import { NotFoundPage } from "./pages/NotFoundPage";
import { OverviewPage } from "./pages/OverviewPage";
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
            element={
              <SectionPlaceholderPage
                title="Experiments"
                description="Browse experiment groups, tags, and cross-run metric comparisons."
                plannedPhase="Phase 5.2"
                icon={<FlaskConical className="h-4 w-4" />}
                plannedCapabilities={[
                  "Experiment directory with tag & metric filtering",
                  "Side-by-side hyperparameter diffing",
                  "Best-run leaderboards per experiment",
                  "Experiment metadata and description inspection",
                ]}
              />
            }
          />
          <Route
            path="runs"
            element={
              <SectionPlaceholderPage
                title="Runs"
                description="Inspect individual training runs, full metric curves, parameters, and stack traces."
                plannedPhase="Phase 5.2"
                icon={<Activity className="h-4 w-4" />}
                plannedCapabilities={[
                  "Multi-run metric overlay & smoothing controls",
                  "Immutable parameter & tag inspector",
                  "Run lifecycle timeline and error traceback viewer",
                  "Per-run checkpoint commit history",
                ]}
              />
            }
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
