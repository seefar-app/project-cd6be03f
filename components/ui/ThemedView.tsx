import { View, ViewProps } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

interface ThemedViewProps extends ViewProps {
  variant?: 'default' | 'surface' | 'secondary';
}

export function ThemedView({ style, variant = 'default', ...props }: ThemedViewProps) {
  const theme = useTheme();
  
  const backgrounds = {
    default: theme.background,
    surface: theme.surface,
    secondary: theme.surfaceSecondary,
  };
  
  return (
    <View 
      style={[{ backgroundColor: backgrounds[variant] }, style]} 
      {...props} 
    />
  );
}