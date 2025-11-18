import { createContext } from 'react';
import type { PerfMetrics, PerfMonitorConfig } from '../metrics/types';
import type { RenderCollector } from '../metrics/collectors/RenderCollector';

export interface PerfMonitorContextValue {
  config: Required<PerfMonitorConfig>;
  metrics: PerfMetrics;
  renderCollector: RenderCollector | null;
}

const defaultConfig: Required<PerfMonitorConfig> = {
  enabled: true,
  showOverlay: true,
  position: 'top-right',
  samplingIntervalMs: 500,
  theme: 'dark',
  zIndex: 9999,
  draggable: false,
  minimized: false,
  alerts: {
    lowFpsThreshold: 30,
    highMemoryThreshold: 200,
  },
};

const defaultMetrics: PerfMetrics = {
  jsFps: 60,
  uiFps: undefined,
  memoryMb: undefined,
  renderCount: 0,
  timestamp: Date.now(),
};

export const PerfMonitorContext = createContext<PerfMonitorContextValue | null>(
  null
);

export { defaultConfig, defaultMetrics };
