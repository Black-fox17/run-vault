import type {
  ExperimentDetailData,
  ExperimentDirectoryItem,
  OverviewSnapshot,
  RunDetail,
} from "../domain/types";
import { DEMO_OVERVIEW_SNAPSHOT } from "./demoFixture";
import {
  buildDemoExperimentDirectory,
  DEMO_RUN_DETAILS,
} from "./demoRunsFixture";
import type { DashboardDataProvider } from "./repository";

export interface DemoProviderOptions {
  readonly delayMs?: number;
  readonly snapshot?: OverviewSnapshot;
  readonly runs?: readonly RunDetail[];
  readonly experiments?: readonly ExperimentDirectoryItem[];
  readonly simulateError?: string;
}

export class DemoDashboardDataProvider implements DashboardDataProvider {
  public readonly source = "demo" as const;
  private readonly delayMs: number;
  private readonly snapshot: OverviewSnapshot;
  private readonly runs: readonly RunDetail[];
  private readonly experiments: readonly ExperimentDirectoryItem[];
  private readonly simulateError: string | undefined;

  public constructor(options: DemoProviderOptions = {}) {
    this.delayMs = options.delayMs ?? 0;
    this.snapshot = options.snapshot ?? DEMO_OVERVIEW_SNAPSHOT;
    this.runs = options.runs ?? DEMO_RUN_DETAILS;
    this.experiments =
      options.experiments ?? buildDemoExperimentDirectory(this.runs);
    this.simulateError = options.simulateError;
  }

  private async maybeDelayOrThrow(): Promise<void> {
    if (this.delayMs > 0) {
      await new Promise<void>((resolve) => {
        setTimeout(resolve, this.delayMs);
      });
    }
    if (this.simulateError) {
      throw new Error(this.simulateError);
    }
  }

  public async getOverview(): Promise<OverviewSnapshot> {
    await this.maybeDelayOrThrow();
    return this.snapshot;
  }

  public async listExperiments(): Promise<readonly ExperimentDirectoryItem[]> {
    await this.maybeDelayOrThrow();
    return this.experiments;
  }

  public async getExperimentDetail(
    experimentId: string
  ): Promise<ExperimentDetailData | null> {
    await this.maybeDelayOrThrow();
    const experiment = this.experiments.find((e) => e.id === experimentId);
    if (!experiment) {
      return null;
    }
    const runs = this.runs.filter((r) => r.experimentId === experimentId);
    return { experiment, runs };
  }

  public async listRuns(): Promise<readonly RunDetail[]> {
    await this.maybeDelayOrThrow();
    return this.runs;
  }

  public async getRunDetail(runId: string): Promise<RunDetail | null> {
    await this.maybeDelayOrThrow();
    return this.runs.find((r) => r.id === runId) ?? null;
  }

  public async getRunsByIds(
    runIds: readonly string[]
  ): Promise<readonly RunDetail[]> {
    await this.maybeDelayOrThrow();
    const runMap = new Map(this.runs.map((r) => [r.id, r]));
    const resolved: RunDetail[] = [];
    for (const id of runIds) {
      const match = runMap.get(id);
      if (match) {
        resolved.push(match);
      }
    }
    return resolved;
  }
}

export const defaultDemoProvider = new DemoDashboardDataProvider();
