import { StyleSheet } from 'react-native';
import type { OverlayPosition, Theme } from '../metrics/types';

export const getPositionStyle = (
  position: OverlayPosition
): { top?: number; bottom?: number; left?: number; right?: number } => {
  switch (position) {
    case 'top-left':
      return { top: 50, left: 10 };
    case 'top-right':
      return { top: 50, right: 10 };
    case 'bottom-left':
      return { bottom: 50, left: 10 };
    case 'bottom-right':
      return { bottom: 50, right: 10 };
  }
};

export const getThemeColors = (theme: Theme) => {
  const isDark = theme === 'dark';

  return {
    background: isDark ? 'rgba(0, 0, 0, 0.85)' : 'rgba(255, 255, 255, 0.95)',
    text: isDark ? '#FFFFFF' : '#000000',
    textSecondary: isDark ? '#AAAAAA' : '#666666',
    border: isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
  };
};

export const createStyles = (theme: Theme) => {
  const colors = getThemeColors(theme);

  return StyleSheet.create({
    container: {
      position: 'absolute',
      backgroundColor: colors.background,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 8,
      minWidth: 120,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
    },
    minimizedContainer: {
      padding: 6,
      minWidth: 80,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    title: {
      fontSize: 12,
      fontWeight: 'bold',
      color: colors.text,
    },
    toggleButton: {
      padding: 4,
    },
    toggleText: {
      fontSize: 10,
      color: colors.textSecondary,
    },
    metricRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginVertical: 3,
    },
    metricLabel: {
      fontSize: 11,
      color: colors.textSecondary,
      marginRight: 8,
    },
    metricValue: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.text,
      fontFamily: 'monospace',
    },
    minimizedText: {
      fontSize: 14,
      fontWeight: 'bold',
      color: colors.text,
      fontFamily: 'monospace',
    },
  });
};
