import { BaseMetricCollector } from '../base/MetricCollector';

export class FpsCollector extends BaseMetricCollector<number> {
  private frameCount = 0;
  private lastTime = 0;
  private currentFps = 60;
  private rafId: number | null = null;

  start(): void {
    if (this.isRunning) {
      return;
    }

    this.isRunning = true;
    this.frameCount = 0;
    this.lastTime = performance.now();
    this.scheduleFrame();
  }

  stop(): void {
    if (!this.isRunning) {
      return;
    }

    this.isRunning = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  getValue(): number {
    return Math.round(this.currentFps);
  }

  private scheduleFrame = (): void => {
    if (!this.isRunning) {
      return;
    }

    this.rafId = requestAnimationFrame((currentTime) => {
      this.frameCount++;

      const elapsed = currentTime - this.lastTime;

      // Update FPS every second
      if (elapsed >= 1000) {
        this.currentFps = (this.frameCount * 1000) / elapsed;
        this.frameCount = 0;
        this.lastTime = currentTime;
      }

      this.scheduleFrame();
    });
  };
}
