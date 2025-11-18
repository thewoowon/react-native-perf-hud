import { useContext, useEffect, useRef } from 'react';
import { PerfMonitorContext } from '../context/PerfMonitorContext';

export const useRenderCount = (componentName?: string): number => {
  const context = useContext(PerfMonitorContext);
  const renderCountRef = useRef(0);

  const name = componentName || 'Anonymous';

  useEffect(() => {
    renderCountRef.current++;

    if (context?.renderCollector) {
      context.renderCollector.trackRender(name);
    }
  });

  if (!context || !context.renderCollector) {
    return renderCountRef.current;
  }

  return context.renderCollector.getRenderCount(name);
};
