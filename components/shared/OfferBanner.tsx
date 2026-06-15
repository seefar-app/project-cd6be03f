import React, { useRef } from 'react';
import { View, Text, StyleSheet, Pressable, Animated, ImageBackground } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Offer } from '@/types';
import { useTheme } from '@/hooks/useTheme';

interface OfferBannerProps {
  offer: Offer;
  onPress?: () => void;
}

export function OfferBanner({ offer, onPress }: OfferBannerProps) {
  const theme = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  
  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  };
  
  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      useNativeDriver: true,
    }).start();
  };
  
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.();
  };
  
  const discountText = offer.discountType === 'percentage' 
    ? `${offer.discount}% OFF` 
    : `$${offer.discount} OFF`;
  
  return (
    <Animated.View style={[styles.container, { transform: [{ scale: scaleAnim }] }]}>
      <Pressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <ImageBackground
          source={{ uri: offer.image }}
          style={styles.background}
          imageStyle={styles.imageStyle}
        >
          <LinearGradient
            colors={['rgba(0,0,0,0.1)', 'rgba(0,0,0,0.7)']}
            style={styles.gradient}
          >
            <View style={styles.content}>
              <View style={styles.discountBadge}>
                <Text style={styles.discountText}>{discountText}</Text>
              </View>
              <Text style={styles.title}>{offer.title}</Text>
              <Text style={styles.description} numberOfLines={2}>
                {offer.description}
              </Text>
              <View style={styles.footer}>
                <Text style={styles.shopNow}>Shop Now</Text>
                <Ionicons name="arrow-forward" size={16} color="#ffffff" />
              </View>
            </View>
          </LinearGradient>
        </ImageBackground>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginRight: 16,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  background: {
    width: 300,
    height: 180,
  },
  imageStyle: {
    borderRadius: 24,
  },
  gradient: {
    flex: 1,
    borderRadius: 24,
    padding: 20,
    justifyContent: 'flex-end',
  },
  content: {},
  discountBadge: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  discountText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  title: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  description: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    marginBottom: 8,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  shopNow: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
});