import React, { useState, useContext, useRef } from 'react';
import { View, Text, TouchableOpacity, Animated } from 'react-native';
import { PerfMonitorContext } from '../context/PerfMonitorContext';
import { createStyles, getPositionStyle } from './styles';
import { MetricCard } from './components/MetricCard';
import {
  formatFps,
  formatMemory,
  formatRenderCount,
  getFpsColor,
} from '../utils/formatters';

let PanGestureHandler: any;
let State: any;

try {
  const GestureHandler = require('react-native-gesture-handler');
  PanGestureHandler = GestureHandler.PanGestureHandler;
  State = GestureHandler.State;
} catch (e) {
  // react-native-gesture-handler not installed
}

export const DraggablePerfOverlay: React.FC = () => {
  const context = useContext(PerfMonitorContext);
  const [isExpanded, setIsExpanded] = useState(!context?.config.minimized);

  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const lastOffset = useRef({ x: 0, y: 0 });

  if (!context) {
    return null;
  }

  const { config, metrics } = context;
  const styles = createStyles(config.theme);
  const initialPosition = getPositionStyle(config.position);
  const fpsColor = getFpsColor(
    metrics.jsFps,
    config.alerts?.lowFpsThreshold
  );

  const toggleExpanded = () => {
    setIsExpanded((prev) => !prev);
  };

  // If gesture handler is not available or draggable is disabled, use static overlay
  if (!PanGestureHandler || !config.draggable) {
    return (
      <View
        style={[
          styles.container,
          isExpanded ? {} : styles.minimizedContainer,
          initialPosition,
          { zIndex: config.zIndex },
        ]}
      >
        {renderContent()}
      </View>
    );
  }

  const onGestureEvent = Animated.event(
    [
      {
        nativeEvent: {
          translationX: translateX,
          translationY: translateY,
        },
      },
    ],
    { useNativeDriver: false }
  );

  const onHandlerStateChange = (event: any) => {
    if (event.nativeEvent.oldState === State.ACTIVE) {
      lastOffset.current = {
        x: lastOffset.current.x + event.nativeEvent.translationX,
        y: lastOffset.current.y + event.nativeEvent.translationY,
      };
      translateX.setOffset(lastOffset.current.x);
      translateY.setOffset(lastOffset.current.y);
      translateX.setValue(0);
      translateY.setValue(0);
    }
  };

  function renderContent() {
    if (!isExpanded) {
      return (
        <TouchableOpacity
          onPress={toggleExpanded}
          activeOpacity={0.8}
          style={{ alignItems: 'center', justifyContent: 'center' }}
        >
          <Text style={[styles.minimizedText, { color: fpsColor }]}>
            {formatFps(metrics.jsFps)}
          </Text>
        </TouchableOpacity>
      );
    }

    return (
      <>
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
      </>
    );
  }

  return (
    <PanGestureHandler
      onGestureEvent={onGestureEvent}
      onHandlerStateChange={onHandlerStateChange}
    >
      <Animated.View
        style={[
          styles.container,
          isExpanded ? {} : styles.minimizedContainer,
          initialPosition,
          {
            zIndex: config.zIndex,
            transform: [{ translateX }, { translateY }],
          },
        ]}
      >
        {renderContent()}
      </Animated.View>
    </PanGestureHandler>
  );
};
