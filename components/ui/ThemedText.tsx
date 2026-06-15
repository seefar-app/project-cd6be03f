import { Text, TextProps, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

interface ThemedTextProps extends TextProps {
  variant?: 'default' | 'secondary' | 'tertiary' | 'primary' | 'error';
  size?: 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl';
  weight?: 'normal' | 'medium' | 'semibold' | 'bold';
}

export function ThemedText({ 
  style, 
  variant = 'default', 
  size = 'base',
  weight = 'normal',
  ...props 
}: ThemedTextProps) {
  const theme = useTheme();
  
  const colors = {
    default: theme.text,
    secondary: theme.textSecondary,
    tertiary: theme.textTertiary,
    primary: theme.primary,
    error: theme.error,
  };
  
  const sizes = {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
  };
  
  const weights = {
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  };
  
  return (
    <Text 
      style={[
        { 
          color: colors[variant], 
          fontSize: sizes[size],
          fontWeight: weights[weight],
        }, 
        style
      ]} 
      {...props} 
    />
  );
}