import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView,
  Pressable,
  Animated,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { useStore } from '@/store/useStore';
import { useAuthStore } from '@/store/useAuthStore';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CartItemComponent } from '@/components/shared/CartItem';

export default function CartScreen() {
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuthStore();
  const { cart, cartTotal, cartItemCount, clearCart, createOrder } = useStore();
  
  const [isProcessing, setIsProcessing] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);
  
  const deliveryFee = cartTotal > 50 ? 0 : 4.99;
  const total = cartTotal + deliveryFee;
  
  const handleCheckout = async () => {
    if (!user?.addresses?.[0]) {
      Alert.alert('No Address', 'Please add a delivery address in your profile first.');
      return;
    }
    
    setIsProcessing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    try {
      const order = await createOrder(user.addresses[0], 'Credit Card');
      router.push(`/orders/${order.id}`);
    } catch (error) {
      Alert.alert('Error', 'Failed to place order. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };
  
  const handleClearCart = () => {
    Alert.alert(
      'Clear Cart',
      'Are you sure you want to remove all items?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Clear', 
          style: 'destructive',
          onPress: () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            clearCart();
          }
        },
      ]
    );
  };
  
  if (cart.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
          <Text style={[styles.title, { color: theme.text }]}>Cart</Text>
        </View>
        <View style={styles.emptyContainer}>
          <View style={[styles.emptyIcon, { backgroundColor: theme.surfaceSecondary }]}>
            <Ionicons name="cart-outline" size={64} color={theme.textTertiary} />
          </View>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>Your cart is empty</Text>
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            Add items to start shopping
          </Text>
          <Button
            title="Start Shopping"
            onPress={() => router.push('/(tabs)')}
            style={{ marginTop: 24 }}
          />
        </View>
      </View>
    );
  }
  
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Text style={[styles.title, { color: theme.text }]}>Cart</Text>
        <Pressable onPress={handleClearCart}>
          <Text style={[styles.clearText, { color: theme.error }]}>Clear</Text>
        </Pressable>
      </View>
      
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Animated.View style={{ opacity: fadeAnim }}>
          {/* Cart Items */}
          <View style={styles.itemsContainer}>
            {cart.map(item => (
              <CartItemComponent key={item.id} item={item} />
            ))}
          </View>
          
          {/* Promo Code */}
          <Card style={styles.promoCard}>
            <View style={styles.promoContent}>
              <Ionicons name="pricetag-outline" size={20} color={theme.primary} />
              <Text style={[styles.promoText, { color: theme.text }]}>
                Add promo code
              </Text>
              <Ionicons name="chevron-forward" size={20} color={theme.icon} />
            </View>
          </Card>
          
          {/* Order Summary */}
          <Card style={styles.summaryCard}>
            <Text style={[styles.summaryTitle, { color: theme.text }]}>
              Order Summary
            </Text>
            
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>
                Subtotal ({cartItemCount} items)
              </Text>
              <Text style={[styles.summaryValue, { color: theme.text }]}>
                ${cartTotal.toFixed(2)}
              </Text>
            </View>
            
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>
                Delivery
              </Text>
              {deliveryFee === 0 ? (
                <Text style={[styles.freeDelivery, { color: theme.success }]}>
                  FREE
                </Text>
              ) : (
                <Text style={[styles.summaryValue, { color: theme.text }]}>
                  ${deliveryFee.toFixed(2)}
                </Text>
              )}
            </View>
            
            {deliveryFee > 0 && (
              <View style={[styles.freeDeliveryBanner, { backgroundColor: '#dcfce7' }]}>
                <Ionicons name="information-circle" size={18} color="#15803d" />
                <Text style={styles.freeDeliveryText}>
                  Add ${(50 - cartTotal).toFixed(2)} more for free delivery
                </Text>
              </View>
            )}
            
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            
            <View style={styles.summaryRow}>
              <Text style={[styles.totalLabel, { color: theme.text }]}>
                Total
              </Text>
              <Text style={[styles.totalValue, { color: theme.primary }]}>
                ${total.toFixed(2)}
              </Text>
            </View>
          </Card>
          
          {/* Delivery Address */}
          {user?.addresses?.[0] && (
            <Card style={styles.addressCard}>
              <View style={styles.addressHeader}>
                <Ionicons name="location" size={20} color={theme.primary} />
                <Text style={[styles.addressTitle, { color: theme.text }]}>
                  Deliver to
                </Text>
              </View>
              <Text style={[styles.addressText, { color: theme.textSecondary }]}>
                {user.addresses[0].street}, {user.addresses[0].city}
              </Text>
            </Card>
          )}
        </Animated.View>
      </ScrollView>
      
      {/* Checkout Button */}
      <View style={[styles.checkoutContainer, { paddingBottom: insets.bottom + 16, backgroundColor: theme.surface }]}>
        <Button
          title={`Checkout · $${total.toFixed(2)}`}
          onPress={handleCheckout}
          loading={isProcessing}
          fullWidth
          size="lg"
          icon="card-outline"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
  },
  clearText: {
    fontSize: 15,
    fontWeight: '500',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  itemsContainer: {
    marginBottom: 16,
  },
  promoCard: {
    marginBottom: 16,
  },
  promoContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  promoText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
  summaryCard: {
    marginBottom: 16,
  },
  summaryTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 15,
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: '500',
  },
  freeDelivery: {
    fontSize: 15,
    fontWeight: '600',
  },
  freeDeliveryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    gap: 8,
  },
  freeDeliveryText: {
    color: '#15803d',
    fontSize: 13,
    flex: 1,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  totalLabel: {
    fontSize: 17,
    fontWeight: '600',
  },
  totalValue: {
    fontSize: 22,
    fontWeight: '700',
  },
  addressCard: {
    marginBottom: 16,
  },
  addressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  addressTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  addressText: {
    fontSize: 14,
    marginLeft: 28,
  },
  checkoutContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    textAlign: 'center',
  },
});