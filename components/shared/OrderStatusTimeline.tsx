import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { StatusUpdate, OrderStatus } from '@/types';
import { useTheme } from '@/hooks/useTheme';

interface OrderStatusTimelineProps {
  statusHistory: StatusUpdate[];
  currentStatus: OrderStatus;
}

const statusConfig: Record<OrderStatus, { icon: keyof typeof Ionicons.glyphMap; label: string }> = {
  pending: { icon: 'time-outline', label: 'Order Placed' },
  confirmed: { icon: 'checkmark-circle-outline', label: 'Confirmed' },
  processing: { icon: 'cube-outline', label: 'Processing' },
  ready_for_pickup: { icon: 'bag-check-outline', label: 'Ready for Pickup' },
  out_for_delivery: { icon: 'car-outline', label: 'Out for Delivery' },
  delivered: { icon: 'checkmark-done-circle-outline', label: 'Delivered' },
  cancelled: { icon: 'close-circle-outline', label: 'Cancelled' },
};

export function OrderStatusTimeline({ statusHistory, currentStatus }: OrderStatusTimelineProps) {
  const theme = useTheme();
  
  const getStatusColor = (status: OrderStatus) => {
    if (status === 'cancelled') return theme.error;
    if (status === 'delivered') return theme.success;
    return theme.primary;
  };
  
  return (
    <View style={styles.container}>
      {statusHistory.map((update, index) => {
        const config = statusConfig[update.status];
        const isLast = index === statusHistory.length - 1;
        const isCompleted = index < statusHistory.length;
        
        return (
          <View key={index} style={styles.item}>
            <View style={styles.iconContainer}>
              <View 
                style={[
                  styles.iconCircle,
                  { backgroundColor: getStatusColor(update.status) }
                ]}
              >
                <Ionicons name={config.icon} size={18} color="#ffffff" />
              </View>
              {!isLast && (
                <View 
                  style={[
                    styles.line,
                    { backgroundColor: theme.border }
                  ]}
                />
              )}
            </View>
            <View style={styles.content}>
              <Text style={[styles.label, { color: theme.text }]}>
                {config.label}
              </Text>
              <Text style={[styles.time, { color: theme.textTertiary }]}>
                {format(new Date(update.timestamp), 'MMM d, h:mm a')}
              </Text>
              {update.note && (
                <Text style={[styles.note, { color: theme.textSecondary }]}>
                  {update.note}
                </Text>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
  },
  item: {
    flexDirection: 'row',
    minHeight: 72,
  },
  iconContainer: {
    alignItems: 'center',
    width: 48,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  line: {
    width: 2,
    flex: 1,
    marginVertical: 4,
  },
  content: {
    flex: 1,
    paddingLeft: 12,
    paddingBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  time: {
    fontSize: 13,
  },
  note: {
    fontSize: 13,
    marginTop: 4,
  },
});