import { useContext } from 'react';
import { PerfMonitorContext } from '../context/PerfMonitorContext';
import type { PerfMetrics } from '../metrics/types';

export const usePerfState = (): PerfMetrics => {
  const context = useContext(PerfMonitorContext);

  if (!context) {
    console.warn(
      'usePerfState must be used within a PerfMonitorProvider. Returning default metrics.'
    );
    return {
      jsFps: 0,
      uiFps: undefined,
      memoryMb: undefined,
      renderCount: 0,
      timestamp: Date.now(),
    };
  }

  return context.metrics;
};
