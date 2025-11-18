import React from 'react';
import { View, Text, TextStyle } from 'react-native';
import type { Theme } from '../../metrics/types';
import { createStyles } from '../styles';

interface MetricCardProps {
  label: string;
  value: string;
  valueColor?: TextStyle['color'];
  theme: Theme;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  valueColor,
  theme,
}) => {
  const styles = createStyles(theme);

  return (
    <View style={styles.metricRow}>
      <Text style={styles.metricLabel}>{label}:</Text>
      <Text
        style={[styles.metricValue, valueColor ? { color: valueColor } : {}]}
      >
        {value}
      </Text>
    </View>
  );
};
