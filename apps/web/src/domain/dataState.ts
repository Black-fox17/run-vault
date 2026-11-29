/**
 * Explicit discriminated-union state machine for async dashboard data.
 * Eliminates impossible boolean combinations (e.g. loading + error + empty).
 */

export type DataSourceKind = "demo" | "local-sqlite" | "remote-api";

export interface DataError {
  readonly code: string;
  readonly message: string;
}

export type DataState<T> =
  | { readonly status: "idle" }
  | { readonly status: "loading" }
  | {
      readonly status: "empty";
      readonly source: DataSourceKind;
      readonly reason: string;
    }
  | {
      readonly status: "ready";
      readonly data: T;
      readonly source: DataSourceKind;
      readonly updatedAtIso: string;
    }
  | {
      readonly status: "error";
      readonly error: DataError;
      readonly retryable: boolean;
    };
