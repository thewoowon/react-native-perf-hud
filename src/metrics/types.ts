export type OverlayPosition =
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right';

export type Theme = 'dark' | 'light' | 'auto';

export interface AlertConfig {
  lowFpsThreshold?: number;
  highMemoryThreshold?: number;
}

export interface PerfMonitorConfig {
  enabled?: boolean;
  showOverlay?: boolean;
  position?: OverlayPosition;
  samplingIntervalMs?: number;
  theme?: Theme;
  zIndex?: number;
  draggable?: boolean;
  minimized?: boolean;
  alerts?: AlertConfig;
}

export interface PerfMetrics {
  jsFps: number;
  uiFps?: number;
  memoryMb?: number;
  renderCount: number;
  timestamp: number;
}

export interface RenderInfo {
  componentName: string;
  count: number;
  lastRenderTime: number;
}

export type MetricType = 'fps' | 'memory' | 'render';
