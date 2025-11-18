export interface MetricCollector<T = any> {
  start(): void;
  stop(): void;
  getValue(): T;
  reset(): void;
}

export abstract class BaseMetricCollector<T> implements MetricCollector<T> {
  protected isRunning = false;

  abstract start(): void;
  abstract stop(): void;
  abstract getValue(): T;

  reset(): void {
    this.stop();
    this.start();
  }

  protected checkRunning(): void {
    if (!this.isRunning) {
      throw new Error('Collector is not running. Call start() first.');
    }
  }
}
