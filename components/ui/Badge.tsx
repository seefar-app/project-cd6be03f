import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

interface BadgeProps {
  label: string;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'primary';
  size?: 'sm' | 'md';
  style?: ViewStyle;
}

export function Badge({
  label,
  variant = 'default',
  size = 'md',
  style,
}: BadgeProps) {
  const theme = useTheme();
  
  const getColors = () => {
    switch (variant) {
      case 'success':
        return { bg: '#dcfce7', text: '#15803d' };
      case 'warning':
        return { bg: '#fef3c7', text: '#b45309' };
      case 'error':
        return { bg: '#fee2e2', text: '#dc2626' };
      case 'info':
        return { bg: '#dbeafe', text: '#1d4ed8' };
      case 'primary':
        return { bg: '#dcfce7', text: theme.primary };
      default:
        return { bg: theme.surfaceSecondary, text: theme.textSecondary };
    }
  };
  
  const colors = getColors();
  const isSmall = size === 'sm';
  
  return (
    <View 
      style={[
        styles.container,
        {
          backgroundColor: colors.bg,
          paddingVertical: isSmall ? 4 : 6,
          paddingHorizontal: isSmall ? 8 : 12,
        },
        style,
      ]}
    >
      <Text 
        style={[
          styles.text, 
          { 
            color: colors.text,
            fontSize: isSmall ? 10 : 12,
          }
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 9999,
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});