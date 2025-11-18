export const formatFps = (fps: number): string => {
  return `${Math.round(fps)} fps`;
};

export const formatMemory = (memoryMb: number | undefined): string => {
  if (memoryMb === undefined) {
    return 'N/A';
  }
  return `${Math.round(memoryMb)} MB`;
};

export const formatRenderCount = (count: number): string => {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}k`;
  }
  return `${count}`;
};

export const getFpsColor = (fps: number, threshold = 30): string => {
  if (fps < threshold) {
    return '#FF4444';
  }
  if (fps < 55) {
    return '#FFA500';
  }
  return '#44FF44';
};
