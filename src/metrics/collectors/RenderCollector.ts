import { BaseMetricCollector } from '../base/MetricCollector';
import type { RenderInfo } from '../types';

export class RenderCollector extends BaseMetricCollector<Map<string, RenderInfo>> {
  private renderMap = new Map<string, RenderInfo>();

  start(): void {
    this.isRunning = true;
  }

  stop(): void {
    this.isRunning = false;
    this.renderMap.clear();
  }

  getValue(): Map<string, RenderInfo> {
    return new Map(this.renderMap);
  }

  trackRender(componentName: string): void {
    if (!this.isRunning) {
      return;
    }

    const existing = this.renderMap.get(componentName);

    if (existing) {
      this.renderMap.set(componentName, {
        componentName,
        count: existing.count + 1,
        lastRenderTime: Date.now(),
      });
    } else {
      this.renderMap.set(componentName, {
        componentName,
        count: 1,
        lastRenderTime: Date.now(),
      });
    }
  }

  getTotalRenderCount(): number {
    let total = 0;
    this.renderMap.forEach((info) => {
      total += info.count;
    });
    return total;
  }

  getRenderCount(componentName: string): number {
    return this.renderMap.get(componentName)?.count ?? 0;
  }

  reset(): void {
    this.renderMap.clear();
  }
}
