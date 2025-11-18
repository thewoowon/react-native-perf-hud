import { BaseMetricCollector } from '../base/MetricCollector';
import {
  NativePerfModule,
  isNativeModuleAvailable,
} from '../../native/NativePerfModule';

declare const global: any;
declare const HermesInternal: any;
declare const __DEV__: boolean;

export class MemoryCollector extends BaseMetricCollector<number | undefined> {
  private isHermesAvailable = false;
  private isNativeAvailable = false;
  private currentMemory: number | undefined = undefined;
  private intervalId: NodeJS.Timeout | null = null;

  constructor() {
    super();
    this.checkHermesAvailability();
    this.isNativeAvailable = isNativeModuleAvailable();
    console.log('[MemoryCollector] Native module available:', this.isNativeAvailable);
  }

  private checkHermesAvailability(): void {
    try {
      // Check if HermesInternal is available
      console.log('[MemoryCollector] Checking Hermes...');
      console.log('[MemoryCollector] typeof HermesInternal:', typeof HermesInternal);

      if (typeof HermesInternal !== 'undefined' && HermesInternal !== null) {
        console.log('[MemoryCollector] HermesInternal exists');
        console.log('[MemoryCollector] HermesInternal keys:', Object.keys(HermesInternal));
        console.log('[MemoryCollector] typeof getHeapInfo:', typeof HermesInternal.getHeapInfo);
        console.log('[MemoryCollector] typeof getRuntimeProperties:', typeof HermesInternal.getRuntimeProperties);
      }

      this.isHermesAvailable =
        typeof HermesInternal !== 'undefined' &&
        HermesInternal !== null &&
        (typeof HermesInternal.getHeapInfo === 'function' ||
         typeof HermesInternal.getRuntimeProperties === 'function');

      console.log('[MemoryCollector] Hermes available:', this.isHermesAvailable);
    } catch (e) {
      this.isHermesAvailable = false;
      console.log('[MemoryCollector] Error checking Hermes:', e);
    }
  }

  start(): void {
    this.isRunning = true;

    // If native module is available, start polling memory
    if (this.isNativeAvailable) {
      console.log('[MemoryCollector] Starting native memory polling');
      this.intervalId = setInterval(async () => {
        try {
          const memory = await NativePerfModule?.getMemoryUsage();
          this.currentMemory = memory;
          console.log('[MemoryCollector] Native memory (MB):', memory);
        } catch (error) {
          console.warn('[MemoryCollector] Failed to get native memory:', error);
          this.currentMemory = undefined;
        }
      }, 1000); // Poll every second
    }
  }

  stop(): void {
    this.isRunning = false;

    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  getValue(): number | undefined {
    if (!this.isRunning) {
      return undefined;
    }

    // Priority 1: Use native module if available
    if (this.isNativeAvailable && this.currentMemory !== undefined) {
      return this.currentMemory;
    }

    // Priority 2: Try Hermes APIs
    if (this.isHermesAvailable) {
      try {
        // Try to get Hermes memory stats using getHeapInfo
        if (typeof HermesInternal !== 'undefined' && HermesInternal.getHeapInfo) {
          const heapInfo = HermesInternal.getHeapInfo();
          const memoryMb = heapInfo.heapSize / (1024 * 1024);
          return memoryMb;
        }

        // Try getRuntimeProperties as alternative
        if (typeof HermesInternal !== 'undefined' && HermesInternal.getRuntimeProperties) {
          const props = HermesInternal.getRuntimeProperties();
          // getRuntimeProperties might have different memory info structure
          if (props && props['Heap Size']) {
            const memoryMb = props['Heap Size'] / (1024 * 1024);
            return memoryMb;
          }
        }
      } catch (error) {
        console.warn('[MemoryCollector] Failed to get Hermes memory info:', error);
      }
    }

    // Priority 3: Fallback to performance.memory (web/debug)
    try {
      if (
        typeof performance !== 'undefined' &&
        (performance as any).memory
      ) {
        const memoryInfo = (performance as any).memory;
        const memoryMb = memoryInfo.usedJSHeapSize / (1024 * 1024);
        return memoryMb;
      }
    } catch (error) {
      console.warn('[MemoryCollector] Failed to get performance.memory:', error);
    }

    return undefined;
  }

  isSupported(): boolean {
    return this.isNativeAvailable || this.isHermesAvailable;
  }
}
