import type { DataSourceKind } from "../domain/dataState";
import type {
  ExperimentDetailData,
  ExperimentDirectoryItem,
  OverviewSnapshot,
  RunDetail,
} from "../domain/types";

export interface DashboardDataProvider {
  readonly source: DataSourceKind;
  getOverview(): Promise<OverviewSnapshot>;
  listExperiments(): Promise<readonly ExperimentDirectoryItem[]>;
  getExperimentDetail(experimentId: string): Promise<ExperimentDetailData | null>;
  listRuns(): Promise<readonly RunDetail[]>;
  getRunDetail(runId: string): Promise<RunDetail | null>;
  getRunsByIds(runIds: readonly string[]): Promise<readonly RunDetail[]>;
}
