import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  PerfMonitorContext,
  defaultConfig,
  defaultMetrics,
} from './PerfMonitorContext';
import type {
  PerfMetrics,
  PerfMonitorConfig,
} from '../metrics/types';
import { FpsCollector } from '../metrics/collectors/FpsCollector';
import { RenderCollector } from '../metrics/collectors/RenderCollector';
import { PerfOverlay } from '../overlay/PerfOverlay';

interface PerfMonitorProviderProps {
  children: React.ReactNode;
  config?: PerfMonitorConfig;
}

export const PerfMonitorProvider: React.FC<PerfMonitorProviderProps> = ({
  children,
  config: userConfig,
}) => {
  const config = useMemo(
    () => ({ ...defaultConfig, ...userConfig }),
    [userConfig]
  );

  const [metrics, setMetrics] = useState<PerfMetrics>(defaultMetrics);

  const fpsCollectorRef = useRef<FpsCollector | null>(null);
  const renderCollectorRef = useRef<RenderCollector | null>(null);

  useEffect(() => {
    if (!config.enabled) {
      return;
    }

    const fpsCollector = new FpsCollector();
    const renderCollector = new RenderCollector();

    fpsCollectorRef.current = fpsCollector;
    renderCollectorRef.current = renderCollector;

    fpsCollector.start();
    renderCollector.start();

    const intervalId = setInterval(() => {
      const jsFps = fpsCollector.getValue();
      const renderCount = renderCollector.getTotalRenderCount();

      setMetrics({
        jsFps,
        uiFps: undefined,
        memoryMb: undefined,
        renderCount,
        timestamp: Date.now(),
      });
    }, config.samplingIntervalMs);

    return () => {
      clearInterval(intervalId);
      fpsCollector.stop();
      renderCollector.stop();
    };
  }, [config.enabled, config.samplingIntervalMs]);

  const contextValue = useMemo(
    () => ({
      config,
      metrics,
      renderCollector: renderCollectorRef.current!,
    }),
    [config, metrics]
  );

  if (!config.enabled) {
    return <>{children}</>;
  }

  return (
    <PerfMonitorContext.Provider value={contextValue}>
      {children}
      {config.showOverlay && <PerfOverlay />}
    </PerfMonitorContext.Provider>
  );
};
