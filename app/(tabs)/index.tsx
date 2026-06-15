import React, { useEffect, useRef, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  FlatList,
  RefreshControl,
  Animated,
  Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useStore } from '@/store/useStore';
import { useAuthStore } from '@/store/useAuthStore';
import { Avatar } from '@/components/ui/Avatar';
import { Card } from '@/components/ui/Card';
import { Skeleton, SkeletonCard } from '@/components/ui/Skeleton';
import { ProductCard } from '@/components/shared/ProductCard';
import { OfferBanner } from '@/components/shared/OfferBanner';
import { CategoryPill } from '@/components/shared/CategoryPill';

export default function HomeScreen() {
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuthStore();
  const { 
    products, 
    featuredProducts, 
    categories, 
    offers, 
    packs,
    selectedCategory,
    isLoadingProducts,
    fetchProducts,
    filterByCategory,
  } = useStore();
  
  const [refreshing, setRefreshing] = React.useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  
  useEffect(() => {
    fetchProducts();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);
  
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchProducts();
    setRefreshing(false);
  }, []);
  
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };
  
  const filteredProducts = selectedCategory 
    ? products.filter(p => p.category === selectedCategory)
    : products;
  
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            tintColor={theme.primary}
          />
        }
      >
        {/* Header */}
        <LinearGradient
          colors={['#16a34a', '#22c55e']}
          style={[styles.header, { paddingTop: insets.top + 16 }]}
        >
          <View style={styles.headerContent}>
            <View style={styles.headerLeft}>
              <Text style={styles.greeting}>{getGreeting()}</Text>
              <Text style={styles.userName}>{user?.name || 'Guest'}</Text>
            </View>
            <View style={styles.headerRight}>
              <Pressable style={styles.iconButton}>
                <Ionicons name="notifications-outline" size={24} color="#ffffff" />
              </Pressable>
              <Avatar 
                source={user?.avatar} 
                name={user?.name} 
                size="md"
              />
            </View>
          </View>
          
          {/* Search Bar */}
          <Pressable 
            style={[styles.searchBar, { backgroundColor: 'rgba(255,255,255,0.2)' }]}
            onPress={() => router.push('/(tabs)/search')}
          >
            <Ionicons name="search" size={20} color="rgba(255,255,255,0.8)" />
            <Text style={styles.searchPlaceholder}>Search products...</Text>
          </Pressable>
        </LinearGradient>
        
        <Animated.View style={{ opacity: fadeAnim }}>
          {/* Offers Carousel */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Today's Deals
              </Text>
              <Pressable>
                <Text style={[styles.seeAll, { color: theme.primary }]}>See All</Text>
              </Pressable>
            </View>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.offersContainer}
            >
              {offers.map(offer => (
                <OfferBanner key={offer.id} offer={offer} />
              ))}
            </ScrollView>
          </View>
          
          {/* Categories */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Categories
            </Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoriesContainer}
            >
              <CategoryPill
                category={{ id: '', name: 'All', icon: '🛒', color: '#16a34a', productCount: products.length }}
                isSelected={selectedCategory === null}
                onPress={() => filterByCategory(null)}
              />
              {categories.map(category => (
                <CategoryPill
                  key={category.id}
                  category={category}
                  isSelected={selectedCategory === category.id}
                  onPress={() => filterByCategory(category.id)}
                />
              ))}
            </ScrollView>
          </View>
          
          {/* Featured Products */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                {selectedCategory 
                  ? categories.find(c => c.id === selectedCategory)?.name || 'Products'
                  : 'Featured Products'
                }
              </Text>
              <Text style={[styles.productCount, { color: theme.textTertiary }]}>
                {filteredProducts.length} items
              </Text>
            </View>
            
            {isLoadingProducts ? (
              <View style={styles.productsGrid}>
                {[1, 2, 3, 4].map(i => (
                  <View key={i} style={styles.productCardWrapper}>
                    <SkeletonCard />
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.productsGrid}>
                {filteredProducts.map(product => (
                  <ProductCard key={product.id} product={product} variant="grid" />
                ))}
              </View>
            )}
          </View>
          
          {/* Promotional Packs */}
          <View style={[styles.section, { marginBottom: 24 }]}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Value Packs
              </Text>
              <Pressable>
                <Text style={[styles.seeAll, { color: theme.primary }]}>See All</Text>
              </Pressable>
            </View>
            {packs.map(pack => (
              <Card key={pack.id} style={styles.packCard}>
                <View style={styles.packContent}>
                  <View style={styles.packInfo}>
                    <Text style={[styles.packName, { color: theme.text }]}>{pack.name}</Text>
                    <Text style={[styles.packDescription, { color: theme.textSecondary }]}>
                      {pack.description}
                    </Text>
                    <View style={styles.packPricing}>
                      <Text style={[styles.packPrice, { color: theme.primary }]}>
                        ${pack.bundlePrice.toFixed(2)}
                      </Text>
                      <Text style={[styles.packOriginal, { color: theme.textTertiary }]}>
                        ${pack.originalPrice.toFixed(2)}
                      </Text>
                      <View style={[styles.savingsBadge, { backgroundColor: '#dcfce7' }]}>
                        <Text style={styles.savingsText}>Save ${pack.savings.toFixed(2)}</Text>
                      </View>
                    </View>
                  </View>
                </View>
              </Card>
            ))}
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerLeft: {},
  greeting: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
  },
  userName: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '700',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
    gap: 10,
  },
  searchPlaceholder: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 15,
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '600',
  },
  productCount: {
    fontSize: 14,
  },
  offersContainer: {
    paddingRight: 20,
  },
  categoriesContainer: {
    paddingRight: 20,
    marginTop: 8,
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  productCardWrapper: {
    width: '48%',
    marginBottom: 16,
  },
  packCard: {
    marginBottom: 12,
  },
  packContent: {
    flexDirection: 'row',
  },
  packInfo: {
    flex: 1,
  },
  packName: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 4,
  },
  packDescription: {
    fontSize: 13,
    marginBottom: 8,
  },
  packPricing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  packPrice: {
    fontSize: 18,
    fontWeight: '700',
  },
  packOriginal: {
    fontSize: 14,
    textDecorationLine: 'line-through',
  },
  savingsBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  savingsText: {
    color: '#15803d',
    fontSize: 11,
    fontWeight: '600',
  },
});