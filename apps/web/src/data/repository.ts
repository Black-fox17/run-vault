import type { DataSourceKind } from "../domain/dataState";
import type { OverviewSnapshot } from "../domain/types";

export interface DashboardDataProvider {
  readonly source: DataSourceKind;
  getOverview(): Promise<OverviewSnapshot>;
}
