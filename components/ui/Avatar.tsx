import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { useTheme } from '@/hooks/useTheme';

interface AvatarProps {
  source?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showStatus?: boolean;
  isOnline?: boolean;
  style?: ViewStyle;
}

export function Avatar({
  source,
  name,
  size = 'md',
  showStatus = false,
  isOnline = false,
  style,
}: AvatarProps) {
  const theme = useTheme();
  
  const getSizeValue = () => {
    switch (size) {
      case 'xs': return 32;
      case 'sm': return 40;
      case 'lg': return 64;
      case 'xl': return 96;
      default: return 48;
    }
  };
  
  const sizeValue = getSizeValue();
  const fontSize = sizeValue / 2.5;
  
  const getInitials = () => {
    if (!name) return '?';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name[0].toUpperCase();
  };
  
  return (
    <View style={[styles.container, { width: sizeValue, height: sizeValue }, style]}>
      {source ? (
        <Image
          source={{ uri: source }}
          style={[styles.image, { width: sizeValue, height: sizeValue, borderRadius: sizeValue / 2 }]}
          contentFit="cover"
          transition={200}
        />
      ) : (
        <View 
          style={[
            styles.fallback, 
            { 
              width: sizeValue, 
              height: sizeValue, 
              borderRadius: sizeValue / 2,
              backgroundColor: theme.primary,
            }
          ]}
        >
          <Text style={[styles.initials, { fontSize, color: '#ffffff' }]}>
            {getInitials()}
          </Text>
        </View>
      )}
      {showStatus && (
        <View 
          style={[
            styles.status,
            { 
              backgroundColor: isOnline ? theme.success : theme.textTertiary,
              borderColor: theme.surface,
              width: sizeValue / 4,
              height: sizeValue / 4,
              borderRadius: sizeValue / 8,
            }
          ]} 
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  image: {
    backgroundColor: '#e2e8f0',
  },
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontWeight: '600',
  },
  status: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderWidth: 2,
  },
});