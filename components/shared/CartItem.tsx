import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { CartItem as CartItemType } from '@/types';
import { useTheme } from '@/hooks/useTheme';
import { useStore } from '@/store/useStore';

interface CartItemProps {
  item: CartItemType;
}

export function CartItemComponent({ item }: CartItemProps) {
  const theme = useTheme();
  const { updateCartQuantity, removeFromCart } = useStore();
  
  const handleIncrement = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    updateCartQuantity(item.id, item.quantity + 1);
  };
  
  const handleDecrement = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (item.quantity > 1) {
      updateCartQuantity(item.id, item.quantity - 1);
    } else {
      removeFromCart(item.id);
    }
  };
  
  const handleRemove = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    removeFromCart(item.id);
  };
  
  return (
    <View style={[styles.container, { backgroundColor: theme.surface }]}>
      <Image
        source={{ uri: item.product.images[0] }}
        style={styles.image}
        contentFit="cover"
        transition={200}
      />
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.name, { color: theme.text }]} numberOfLines={2}>
            {item.product.name}
          </Text>
          <Pressable onPress={handleRemove} hitSlop={8}>
            <Ionicons name="trash-outline" size={18} color={theme.error} />
          </Pressable>
        </View>
        <Text style={[styles.unit, { color: theme.textTertiary }]}>
          {item.product.unit}
        </Text>
        <View style={styles.footer}>
          <Text style={[styles.price, { color: theme.primary }]}>
            ${(item.product.price * item.quantity).toFixed(2)}
          </Text>
          <View style={[styles.quantityControl, { backgroundColor: theme.surfaceSecondary }]}>
            <Pressable onPress={handleDecrement} style={styles.quantityButton}>
              <Ionicons 
                name={item.quantity > 1 ? "remove" : "trash-outline"} 
                size={18} 
                color={item.quantity > 1 ? theme.text : theme.error} 
              />
            </Pressable>
            <Text style={[styles.quantity, { color: theme.text }]}>
              {item.quantity}
            </Text>
            <Pressable onPress={handleIncrement} style={styles.quantityButton}>
              <Ionicons name="add" size={18} color={theme.primary} />
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 12,
    marginBottom: 12,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  content: {
    flex: 1,
    marginLeft: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  unit: {
    fontSize: 12,
    marginTop: 2,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  price: {
    fontSize: 17,
    fontWeight: '700',
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  quantityButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantity: {
    fontSize: 15,
    fontWeight: '600',
    minWidth: 24,
    textAlign: 'center',
  },
});