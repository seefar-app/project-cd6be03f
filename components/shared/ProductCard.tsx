import React, { useRef } from 'react';
import { View, Text, StyleSheet, Pressable, Animated } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Product } from '@/types';
import { useTheme } from '@/hooks/useTheme';
import { useStore } from '@/store/useStore';
import { Badge } from '@/components/ui/Badge';

interface ProductCardProps {
  product: Product;
  variant?: 'grid' | 'list';
}

export function ProductCard({ product, variant = 'grid' }: ProductCardProps) {
  const theme = useTheme();
  const router = useRouter();
  const { addToCart } = useStore();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  
  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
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
    router.push(`/product/${product.id}`);
  };
  
  const handleAddToCart = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    addToCart(product, 1);
  };
  
  if (variant === 'list') {
    return (
      <Animated.View style={[{ transform: [{ scale: scaleAnim }] }]}>
        <Pressable
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={[styles.listContainer, { backgroundColor: theme.surface }]}
        >
          <Image
            source={{ uri: product.images[0] }}
            style={styles.listImage}
            contentFit="cover"
            transition={200}
          />
          <View style={styles.listContent}>
            <Text style={[styles.name, { color: theme.text }]} numberOfLines={2}>
              {product.name}
            </Text>
            <Text style={[styles.unit, { color: theme.textTertiary }]}>
              {product.unit}
            </Text>
            <View style={styles.priceRow}>
              <Text style={[styles.price, { color: theme.primary }]}>
                ${product.price.toFixed(2)}
              </Text>
              {product.originalPrice && (
                <Text style={[styles.originalPrice, { color: theme.textTertiary }]}>
                  ${product.originalPrice.toFixed(2)}
                </Text>
              )}
            </View>
          </View>
          <Pressable 
            onPress={handleAddToCart}
            style={[styles.addButton, { backgroundColor: theme.primary }]}
          >
            <Ionicons name="add" size={22} color="#ffffff" />
          </Pressable>
        </Pressable>
      </Animated.View>
    );
  }
  
  return (
    <Animated.View style={[styles.gridContainer, { transform: [{ scale: scaleAnim }] }]}>
      <Pressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.gridCard, { backgroundColor: theme.surface }]}
      >
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: product.images[0] }}
            style={styles.gridImage}
            contentFit="cover"
            transition={200}
          />
          {product.isOnSale && (
            <View style={styles.saleBadge}>
              <Badge label="Sale" variant="error" size="sm" />
            </View>
          )}
        </View>
        <View style={styles.gridContent}>
          <Text style={[styles.name, { color: theme.text }]} numberOfLines={2}>
            {product.name}
          </Text>
          <Text style={[styles.unit, { color: theme.textTertiary }]}>
            {product.unit}
          </Text>
          <View style={styles.bottomRow}>
            <View>
              <Text style={[styles.price, { color: theme.primary }]}>
                ${product.price.toFixed(2)}
              </Text>
              {product.originalPrice && (
                <Text style={[styles.originalPrice, { color: theme.textTertiary }]}>
                  ${product.originalPrice.toFixed(2)}
                </Text>
              )}
            </View>
            <Pressable 
              onPress={handleAddToCart}
              style={[styles.gridAddButton, { backgroundColor: theme.primary }]}
            >
              <Ionicons name="add" size={20} color="#ffffff" />
            </Pressable>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  gridContainer: {
    width: '48%',
    marginBottom: 16,
  },
  gridCard: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  imageContainer: {
    position: 'relative',
  },
  gridImage: {
    width: '100%',
    height: 140,
  },
  saleBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
  },
  gridContent: {
    padding: 12,
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  unit: {
    fontSize: 12,
    marginBottom: 8,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  price: {
    fontSize: 16,
    fontWeight: '700',
  },
  originalPrice: {
    fontSize: 12,
    textDecorationLine: 'line-through',
  },
  gridAddButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginBottom: 12,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  listImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  listContent: {
    flex: 1,
    marginLeft: 12,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});