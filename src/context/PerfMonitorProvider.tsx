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
import { MemoryCollector } from '../metrics/collectors/MemoryCollector';
import { NativeUiFpsCollector } from '../metrics/collectors/NativeUiFpsCollector';
import { PerfOverlay } from '../overlay/PerfOverlay';
import { DraggablePerfOverlay } from '../overlay/DraggablePerfOverlay';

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
  const memoryCollectorRef = useRef<MemoryCollector | null>(null);
  const nativeUiFpsCollectorRef = useRef<NativeUiFpsCollector | null>(null);

  useEffect(() => {
    if (!config.enabled) {
      return;
    }

    const fpsCollector = new FpsCollector();
    const renderCollector = new RenderCollector();
    const memoryCollector = new MemoryCollector();
    const nativeUiFpsCollector = new NativeUiFpsCollector(
      config.samplingIntervalMs
    );

    fpsCollectorRef.current = fpsCollector;
    renderCollectorRef.current = renderCollector;
    memoryCollectorRef.current = memoryCollector;
    nativeUiFpsCollectorRef.current = nativeUiFpsCollector;

    fpsCollector.start();
    renderCollector.start();
    memoryCollector.start();
    nativeUiFpsCollector.start();

    const intervalId = setInterval(() => {
      const jsFps = fpsCollector.getValue();
      const renderCount = renderCollector.getTotalRenderCount();
      const memoryMb = memoryCollector.getValue();
      const uiFps = nativeUiFpsCollector.getValue();

      setMetrics({
        jsFps,
        uiFps,
        memoryMb,
        renderCount,
        timestamp: Date.now(),
      });
    }, config.samplingIntervalMs);

    return () => {
      clearInterval(intervalId);
      fpsCollector.stop();
      renderCollector.stop();
      memoryCollector.stop();
      nativeUiFpsCollector.stop();
    };
  }, [config.enabled, config.samplingIntervalMs]);

  const contextValue = useMemo(
    () => ({
      config,
      metrics,
      renderCollector: renderCollectorRef.current,
    }),
    [config, metrics]
  );

  if (!config.enabled) {
    return <>{children}</>;
  }

  const OverlayComponent = config.draggable ? DraggablePerfOverlay : PerfOverlay;

  return (
    <PerfMonitorContext.Provider value={contextValue}>
      {children}
      {config.showOverlay && <OverlayComponent />}
    </PerfMonitorContext.Provider>
  );
};
