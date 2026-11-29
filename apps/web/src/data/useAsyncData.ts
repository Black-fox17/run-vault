import { useCallback, useEffect, useState } from "react";
import type { DataSourceKind, DataState } from "../domain/dataState";

export interface UseAsyncDataOptions<T> {
  readonly source: DataSourceKind;
  readonly loader: () => Promise<T>;
  readonly isEmpty?: (data: T) => boolean;
  readonly emptyReason?: string;
  readonly deps: readonly unknown[];
}

export function useAsyncData<T>({
  source,
  loader,
  isEmpty,
  emptyReason = "No data available.",
  deps,
}: UseAsyncDataOptions<T>): {
  state: DataState<T>;
  reload: () => void;
} {
  const [state, setState] = useState<DataState<T>>({ status: "loading" });
  const [reloadToken, setReloadToken] = useState(0);

  const reload = useCallback(() => {
    setReloadToken((n) => n + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setState({ status: "loading" });

    loader()
      .then((data) => {
        if (cancelled) return;
        if (isEmpty && isEmpty(data)) {
          setState({ status: "empty", source, reason: emptyReason });
          return;
        }
        setState({
          status: "ready",
          data,
          source,
          updatedAtIso: new Date().toISOString(),
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message =
          err instanceof Error ? err.message : "Unable to load data.";
        setState({
          status: "error",
          error: { code: "LOAD_FAILED", message },
          retryable: true,
        });
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadToken]);

  return { state, reload };
}
