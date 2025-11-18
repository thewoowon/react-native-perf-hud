import { BaseMetricCollector } from '../base/MetricCollector';
import {
  NativePerfModule,
  isNativeModuleAvailable,
} from '../../native/NativePerfModule';

export class NativeUiFpsCollector extends BaseMetricCollector<
  number | undefined
> {
  private currentFps: number | undefined = undefined;
  private intervalId: NodeJS.Timeout | null = null;

  constructor(private updateIntervalMs: number = 500) {
    super();
  }

  start(): void {
    if (this.isRunning || !isNativeModuleAvailable()) {
      return;
    }

    this.isRunning = true;
    NativePerfModule?.startMonitoring();

    this.intervalId = setInterval(async () => {
      if (!this.isRunning) {
        return;
      }

      try {
        const fps = await NativePerfModule?.getCurrentFps();
        this.currentFps = fps;
      } catch (error) {
        console.warn('[NativeUiFpsCollector] Failed to get FPS:', error);
        this.currentFps = undefined;
      }
    }, this.updateIntervalMs);
  }

  stop(): void {
    if (!this.isRunning) {
      return;
    }

    this.isRunning = false;

    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    if (isNativeModuleAvailable()) {
      NativePerfModule?.stopMonitoring();
    }
  }

  getValue(): number | undefined {
    return this.currentFps;
  }

  isSupported(): boolean {
    return isNativeModuleAvailable();
  }
}
