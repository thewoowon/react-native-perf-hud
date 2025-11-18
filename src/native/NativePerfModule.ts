import { NativeModules } from 'react-native';

export interface NativePerfModuleType {
  startMonitoring(): void;
  stopMonitoring(): void;
  getCurrentFps(): Promise<number>;
  getMemoryUsage(): Promise<number>;
}

const { RNPerfHudModule } = NativeModules;

export const NativePerfModule: NativePerfModuleType | null =
  RNPerfHudModule || null;

export const isNativeModuleAvailable = (): boolean => {
  return RNPerfHudModule !== null && RNPerfHudModule !== undefined;
};
