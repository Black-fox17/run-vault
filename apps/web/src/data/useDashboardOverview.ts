import { useCallback, useEffect, useState } from "react";
import type { DataState } from "../domain/dataState";
import type { OverviewSnapshot } from "../domain/types";
import type { DashboardDataProvider } from "./repository";

export function useDashboardOverview(provider: DashboardDataProvider): {
  state: DataState<OverviewSnapshot>;
  reload: () => void;
} {
  const [state, setState] = useState<DataState<OverviewSnapshot>>({
    status: "loading",
  });
  const [reloadToken, setReloadToken] = useState(0);

  const reload = useCallback(() => {
    setReloadToken((n) => n + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setState({ status: "loading" });

    provider
      .getOverview()
      .then((snapshot) => {
        if (cancelled) return;
        const isEmpty =
          snapshot.counts.totalExperiments === 0 &&
          snapshot.counts.totalRuns === 0 &&
          snapshot.recentRuns.length === 0;

        if (isEmpty) {
          setState({
            status: "empty",
            source: provider.source,
            reason: "No experiments or training runs have been recorded yet.",
          });
          return;
        }

        setState({
          status: "ready",
          data: snapshot,
          source: provider.source,
          updatedAtIso: new Date().toISOString(),
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message =
          err instanceof Error
            ? err.message
            : "Unable to load dashboard overview data.";
        setState({
          status: "error",
          error: { code: "LOAD_FAILED", message },
          retryable: true,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [provider, reloadToken]);

  return { state, reload };
}
