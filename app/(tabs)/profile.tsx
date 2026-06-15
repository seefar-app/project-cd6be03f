import React, { useRef, useEffect } from 'react';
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
import { useAuthStore } from '@/store/useAuthStore';
import { useStore } from '@/store/useStore';
import { Avatar } from '@/components/ui/Avatar';
import { Card } from '@/components/ui/Card';

interface MenuItem {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  subtitle?: string;
  action: () => void;
  color?: string;
  badge?: number;
}

export default function ProfileScreen() {
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuthStore();
  const { orders } = useStore();
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);
  
  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            logout();
            router.replace('/(auth)/login');
          },
        },
      ]
    );
  };
  
  const menuSections: { title: string; items: MenuItem[] }[] = [
    {
      title: 'Orders',
      items: [
        {
          icon: 'receipt-outline',
          label: 'My Orders',
          subtitle: `${orders.length} orders`,
          action: () => {},
          badge: orders.filter(o => o.status !== 'delivered').length,
        },
        {
          icon: 'heart-outline',
          label: 'Favorites',
          subtitle: 'Your saved items',
          action: () => {},
        },
      ],
    },
    {
      title: 'Account',
      items: [
        {
          icon: 'location-outline',
          label: 'Addresses',
          subtitle: `${user?.addresses?.length || 0} saved`,
          action: () => {},
        },
        {
          icon: 'card-outline',
          label: 'Payment Methods',
          subtitle: 'Manage cards',
          action: () => {},
        },
        {
          icon: 'notifications-outline',
          label: 'Notifications',
          subtitle: 'Manage alerts',
          action: () => {},
        },
      ],
    },
    {
      title: 'Support',
      items: [
        {
          icon: 'help-circle-outline',
          label: 'Help Center',
          action: () => {},
        },
        {
          icon: 'chatbubble-outline',
          label: 'Contact Us',
          action: () => {},
        },
        {
          icon: 'document-text-outline',
          label: 'Terms & Privacy',
          action: () => {},
        },
      ],
    },
  ];
  
  const renderMenuItem = (item: MenuItem) => (
    <Pressable
      key={item.label}
      style={[styles.menuItem, { backgroundColor: theme.surface }]}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        item.action();
      }}
    >
      <View style={[styles.menuIconContainer, { backgroundColor: theme.surfaceSecondary }]}>
        <Ionicons name={item.icon} size={20} color={item.color || theme.primary} />
      </View>
      <View style={styles.menuContent}>
        <Text style={[styles.menuLabel, { color: theme.text }]}>{item.label}</Text>
        {item.subtitle && (
          <Text style={[styles.menuSubtitle, { color: theme.textTertiary }]}>
            {item.subtitle}
          </Text>
        )}
      </View>
      <View style={styles.menuRight}>
        {item.badge !== undefined && item.badge > 0 && (
          <View style={[styles.badge, { backgroundColor: theme.accent }]}>
            <Text style={styles.badgeText}>{item.badge}</Text>
          </View>
        )}
        <Ionicons name="chevron-forward" size={20} color={theme.icon} />
      </View>
    </Pressable>
  );
  
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 16 }]}
      >
        <Animated.View style={{ opacity: fadeAnim }}>
          {/* Profile Header */}
          <View style={styles.profileHeader}>
            <Avatar 
              source={user?.avatar}
              name={user?.name}
              size="xl"
            />
            <Text style={[styles.userName, { color: theme.text }]}>
              {user?.name || 'Guest'}
            </Text>
            <Text style={[styles.userEmail, { color: theme.textSecondary }]}>
              {user?.email || 'Not signed in'}
            </Text>
            <Pressable style={[styles.editButton, { backgroundColor: theme.surfaceSecondary }]}>
              <Ionicons name="pencil" size={16} color={theme.primary} />
              <Text style={[styles.editText, { color: theme.primary }]}>Edit Profile</Text>
            </Pressable>
          </View>
          
          {/* Stats */}
          <View style={styles.statsContainer}>
            <Card style={styles.statCard}>
              <Text style={[styles.statValue, { color: theme.primary }]}>
                {orders.length}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Orders
              </Text>
            </Card>
            <Card style={styles.statCard}>
              <Text style={[styles.statValue, { color: theme.accent }]}>
                ${orders.reduce((sum, o) => sum + o.totalPrice, 0).toFixed(0)}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Total Spent
              </Text>
            </Card>
            <Card style={styles.statCard}>
              <Text style={[styles.statValue, { color: theme.success }]}>
                12
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Favorites
              </Text>
            </Card>
          </View>
          
          {/* Menu Sections */}
          {menuSections.map(section => (
            <View key={section.title} style={styles.menuSection}>
              <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
                {section.title}
              </Text>
              <View style={styles.menuList}>
                {section.items.map(renderMenuItem)}
              </View>
            </View>
          ))}
          
          {/* Logout Button */}
          <Pressable
            style={[styles.logoutButton, { backgroundColor: theme.surface }]}
            onPress={handleLogout}
          >
            <Ionicons name="log-out-outline" size={20} color={theme.error} />
            <Text style={[styles.logoutText, { color: theme.error }]}>Logout</Text>
          </Pressable>
          
          {/* Version */}
          <Text style={[styles.version, { color: theme.textTertiary }]}>
            FreshMart v1.0.0
          </Text>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 16,
  },
  userEmail: {
    fontSize: 15,
    marginTop: 4,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginTop: 12,
    gap: 6,
  },
  editText: {
    fontSize: 14,
    fontWeight: '500',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  menuSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
    marginLeft: 4,
  },
  menuList: {
    gap: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuContent: {
    flex: 1,
    marginLeft: 12,
  },
  menuLabel: {
    fontSize: 15,
    fontWeight: '500',
  },
  menuSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 16,
    gap: 8,
    marginTop: 8,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
  },
  version: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 24,
  },
});