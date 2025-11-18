import React, { useState, useContext } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { PerfMonitorContext } from '../context/PerfMonitorContext';
import { createStyles, getPositionStyle } from './styles';
import { MetricCard } from './components/MetricCard';
import {
  formatFps,
  formatMemory,
  formatRenderCount,
  getFpsColor,
} from '../utils/formatters';

export const PerfOverlay: React.FC = () => {
  const context = useContext(PerfMonitorContext);
  const [isExpanded, setIsExpanded] = useState(!context?.config.minimized);

  if (!context) {
    return null;
  }

  const { config, metrics } = context;
  const styles = createStyles(config.theme);
  const positionStyle = getPositionStyle(config.position);
  const fpsColor = getFpsColor(
    metrics.jsFps,
    config.alerts?.lowFpsThreshold
  );

  const toggleExpanded = () => {
    setIsExpanded((prev) => !prev);
  };

  if (!isExpanded) {
    return (
      <TouchableOpacity
        style={[
          styles.container,
          styles.minimizedContainer,
          positionStyle,
          { zIndex: config.zIndex },
        ]}
        onPress={toggleExpanded}
        activeOpacity={0.8}
      >
        <Text style={[styles.minimizedText, { color: fpsColor }]}>
          {formatFps(metrics.jsFps)}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <View
      style={[styles.container, positionStyle, { zIndex: config.zIndex }]}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Performance</Text>
        <TouchableOpacity
          style={styles.toggleButton}
          onPress={toggleExpanded}
          activeOpacity={0.7}
        >
          <Text style={styles.toggleText}>−</Text>
        </TouchableOpacity>
      </View>

      <MetricCard
        label="JS FPS"
        value={formatFps(metrics.jsFps)}
        valueColor={fpsColor}
        theme={config.theme}
      />

      {metrics.uiFps !== undefined && (
        <MetricCard
          label="UI FPS"
          value={formatFps(metrics.uiFps)}
          theme={config.theme}
        />
      )}

      <MetricCard
        label="Memory"
        value={formatMemory(metrics.memoryMb)}
        theme={config.theme}
      />

      <MetricCard
        label="Renders"
        value={formatRenderCount(metrics.renderCount)}
        theme={config.theme}
      />
    </View>
  );
};
