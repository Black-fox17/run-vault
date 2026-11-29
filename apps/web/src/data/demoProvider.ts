import type { OverviewSnapshot } from "../domain/types";
import { DEMO_OVERVIEW_SNAPSHOT } from "./demoFixture";
import type { DashboardDataProvider } from "./repository";

export interface DemoProviderOptions {
  readonly delayMs?: number;
  readonly snapshot?: OverviewSnapshot;
  readonly simulateError?: string;
}

export class DemoDashboardDataProvider implements DashboardDataProvider {
  public readonly source = "demo" as const;
  private readonly delayMs: number;
  private readonly snapshot: OverviewSnapshot;
  private readonly simulateError: string | undefined;

  public constructor(options: DemoProviderOptions = {}) {
    this.delayMs = options.delayMs ?? 0;
    this.snapshot = options.snapshot ?? DEMO_OVERVIEW_SNAPSHOT;
    this.simulateError = options.simulateError;
  }

  public async getOverview(): Promise<OverviewSnapshot> {
    if (this.delayMs > 0) {
      await new Promise<void>((resolve) => {
        setTimeout(resolve, this.delayMs);
      });
    }

    if (this.simulateError) {
      throw new Error(this.simulateError);
    }

    return this.snapshot;
  }
}

export const defaultDemoProvider = new DemoDashboardDataProvider();
