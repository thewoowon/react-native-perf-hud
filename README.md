# react-native-perf-hud

Real-time performance monitoring overlay for React Native apps. Track FPS, memory usage, and component render counts during development.

## Features

- **JS FPS Monitoring**: Track JavaScript thread frame rate in real-time
- **Render Count Tracking**: Monitor component re-render frequency
- **Lightweight Overlay**: Minimal, toggleable HUD that stays out of your way
- **Customizable**: Position, theme, and alert thresholds
- **Development-Only**: Easy to disable for production builds
- **TypeScript Support**: Full type definitions included

## Installation

```bash
npm install react-native-perf-hud
# or
yarn add react-native-perf-hud
```

## Quick Start

### 1. Wrap your app with `PerfMonitorProvider`

```tsx
import { PerfMonitorProvider } from 'react-native-perf-hud';

export default function App() {
  return (
    <PerfMonitorProvider config={{ enabled: __DEV__ }}>
      <YourApp />
    </PerfMonitorProvider>
  );
}
```

That's it! The performance overlay will automatically appear in the top-right corner.

## Configuration

The `PerfMonitorProvider` accepts a `config` prop with the following options:

```typescript
type PerfMonitorConfig = {
  enabled?: boolean;                // Enable/disable monitoring (default: true)
  showOverlay?: boolean;            // Show the overlay HUD (default: true)
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  samplingIntervalMs?: number;      // Update interval in ms (default: 500)
  theme?: 'dark' | 'light' | 'auto'; // Overlay theme (default: 'dark')
  zIndex?: number;                  // Overlay z-index (default: 9999)
  draggable?: boolean;              // Enable drag to reposition (default: false)
  minimized?: boolean;              // Start in minimized state (default: false)
  alerts?: {
    lowFpsThreshold?: number;       // FPS threshold for warning (default: 30)
    highMemoryThreshold?: number;   // Memory threshold in MB (default: 200)
  };
};
```

### Example with custom config

```tsx
<PerfMonitorProvider
  config={{
    enabled: __DEV__,
    position: 'bottom-right',
    theme: 'light',
    samplingIntervalMs: 1000,
    alerts: {
      lowFpsThreshold: 45,
    },
  }}
>
  <YourApp />
</PerfMonitorProvider>
```

## API

### `usePerfState()`

Hook to access current performance metrics programmatically.

```tsx
import { usePerfState } from 'react-native-perf-hud';

function MyComponent() {
  const metrics = usePerfState();

  console.log(metrics.jsFps);      // Current JS FPS
  console.log(metrics.renderCount); // Total render count
  console.log(metrics.memoryMb);    // Memory usage (if available)

  return <View>...</View>;
}
```

### `useRenderCount(componentName?: string)`

Hook to track render count for a specific component.

```tsx
import { useRenderCount } from 'react-native-perf-hud';

function MyComponent() {
  const renderCount = useRenderCount('MyComponent');

  console.log(`MyComponent rendered ${renderCount} times`);

  return <View>...</View>;
}
```

### `PerfOverlay`

The overlay component is automatically rendered by `PerfMonitorProvider` when `showOverlay: true`. You can also render it manually:

```tsx
import { PerfMonitorProvider, PerfOverlay } from 'react-native-perf-hud';

function App() {
  return (
    <PerfMonitorProvider config={{ enabled: __DEV__, showOverlay: false }}>
      <YourApp />
      {/* Render overlay manually */}
      <PerfOverlay />
    </PerfMonitorProvider>
  );
}
```

## Usage Patterns

### Development-only monitoring

```tsx
<PerfMonitorProvider config={{ enabled: __DEV__ }}>
  <App />
</PerfMonitorProvider>
```

### Debug specific screens

```tsx
function ProfileScreen() {
  const renderCount = useRenderCount('ProfileScreen');

  // Log when renders exceed threshold
  useEffect(() => {
    if (renderCount > 50) {
      console.warn('ProfileScreen re-rendered too many times!');
    }
  }, [renderCount]);

  return <View>...</View>;
}
```

### Custom performance monitoring

```tsx
function Dashboard() {
  const metrics = usePerfState();

  useEffect(() => {
    if (metrics.jsFps < 30) {
      // Performance degraded, maybe reduce animations
      console.warn('Low FPS detected:', metrics.jsFps);
    }
  }, [metrics.jsFps]);

  return <View>...</View>;
}
```

## Overlay Controls

- **Tap the overlay**: Toggle between expanded and minimized states
- **Minimized**: Shows only current FPS
- **Expanded**: Shows all metrics (FPS, Memory, Render Count)

## Metrics Explained

### JS FPS
Frame rate of the JavaScript thread, calculated using `requestAnimationFrame`. Ideal value is 60 FPS. Values below 30 FPS indicate performance issues.

### Render Count
Total number of component renders tracked across all components using `useRenderCount()`. Helps identify unnecessary re-renders.

### Memory (Coming Soon)
Memory usage in MB. Currently shows "N/A" - will be supported in Phase 2 for Hermes engine.

## Roadmap

### Phase 1 (Current - MVP)
- ✅ JS FPS monitoring
- ✅ Expandable/collapsible overlay
- ✅ `useRenderCount` hook
- ✅ Configurable position and theme

### Phase 2
- 🔜 Native UI FPS tracking (iOS CADisplayLink, Android Choreographer)
- 🔜 Memory usage tracking (Hermes support)
- 🔜 Draggable overlay

### Phase 3
- 🔜 Network request monitoring plugin
- 🔜 React Profiler auto-tracking
- 🔜 Performance alerts and notifications

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT

## Troubleshooting

### Overlay not showing
- Ensure `enabled: true` and `showOverlay: true` in config
- Check that `PerfMonitorProvider` wraps your app
- Verify no z-index conflicts with other overlays

### FPS shows 0
- Make sure the app is actively rendering
- Check that JavaScript thread is not blocked

### TypeScript errors
- Ensure you have TypeScript 5.0+ installed
- Check that `@types/react` and `@types/react-native` are installed

## Support

- Report issues: https://github.com/wonwoo/react-native-perf-hud/issues
- Documentation: https://github.com/wonwoo/react-native-perf-hud#readme
