import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput,
  FlatList,
  Pressable,
  Animated,
  Keyboard,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useStore } from '@/store/useStore';
import { ProductCard } from '@/components/shared/ProductCard';
import { CategoryPill } from '@/components/shared/CategoryPill';
import { Skeleton, SkeletonListItem } from '@/components/ui/Skeleton';

export default function SearchScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { 
    products, 
    categories, 
    searchQuery, 
    searchResults, 
    selectedCategory,
    searchProducts,
    filterByCategory,
  } = useStore();
  
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const [isSearching, setIsSearching] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);
  
  const handleSearch = (text: string) => {
    setLocalQuery(text);
    setIsSearching(true);
    
    // Debounce search
    const timeout = setTimeout(() => {
      searchProducts(text);
      setIsSearching(false);
    }, 300);
    
    return () => clearTimeout(timeout);
  };
  
  const clearSearch = () => {
    setLocalQuery('');
    searchProducts('');
    inputRef.current?.focus();
  };
  
  const displayProducts = localQuery 
    ? searchResults 
    : selectedCategory 
      ? products.filter(p => p.category === selectedCategory)
      : products;
  
  const recentSearches = ['Organic Bananas', 'Fresh Milk', 'Bread', 'Avocados'];
  const popularCategories = categories.slice(0, 4);
  
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Search Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Text style={[styles.title, { color: theme.text }]}>Search</Text>
        <View style={[styles.searchContainer, { backgroundColor: theme.surfaceSecondary }]}>
          <Ionicons name="search" size={20} color={theme.icon} />
          <TextInput
            ref={inputRef}
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search products, categories..."
            placeholderTextColor={theme.textTertiary}
            value={localQuery}
            onChangeText={handleSearch}
            autoCorrect={false}
          />
          {localQuery.length > 0 && (
            <Pressable onPress={clearSearch}>
              <Ionicons name="close-circle" size={20} color={theme.icon} />
            </Pressable>
          )}
        </View>
      </View>
      
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        {!localQuery ? (
          // Show suggestions when not searching
          <FlatList
            data={displayProducts}
            keyExtractor={(item) => item.id}
            numColumns={2}
            columnWrapperStyle={styles.productRow}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            ListHeaderComponent={
              <>
                {/* Recent Searches */}
                <View style={styles.section}>
                  <Text style={[styles.sectionTitle, { color: theme.text }]}>
                    Recent Searches
                  </Text>
                  <View style={styles.recentList}>
                    {recentSearches.map((term, index) => (
                      <Pressable 
                        key={index} 
                        style={[styles.recentItem, { backgroundColor: theme.surfaceSecondary }]}
                        onPress={() => handleSearch(term)}
                      >
                        <Ionicons name="time-outline" size={16} color={theme.icon} />
                        <Text style={[styles.recentText, { color: theme.text }]}>{term}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
                
                {/* Popular Categories */}
                <View style={styles.section}>
                  <Text style={[styles.sectionTitle, { color: theme.text }]}>
                    Popular Categories
                  </Text>
                  <View style={styles.categoriesRow}>
                    {popularCategories.map(category => (
                      <Pressable 
                        key={category.id}
                        style={[styles.categoryCard, { backgroundColor: theme.surface }]}
                        onPress={() => filterByCategory(category.id)}
                      >
                        <Text style={styles.categoryIcon}>{category.icon}</Text>
                        <Text style={[styles.categoryName, { color: theme.text }]}>
                          {category.name}
                        </Text>
                        <Text style={[styles.categoryCount, { color: theme.textTertiary }]}>
                          {category.productCount} items
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
                
                {/* All Products or Category Products */}
                <View style={styles.sectionHeader}>
                  <Text style={[styles.sectionTitle, { color: theme.text }]}>
                    {selectedCategory 
                      ? categories.find(c => c.id === selectedCategory)?.name 
                      : 'All Products'
                    }
                  </Text>
                  {selectedCategory && (
                    <Pressable onPress={() => filterByCategory(null)}>
                      <Text style={[styles.clearFilter, { color: theme.primary }]}>
                        Clear filter
                      </Text>
                    </Pressable>
                  )}
                </View>
              </>
            }
            renderItem={({ item }) => (
              <View style={styles.productWrapper}>
                <ProductCard product={item} variant="grid" />
              </View>
            )}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="cube-outline" size={64} color={theme.textTertiary} />
                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                  No products found
                </Text>
              </View>
            }
          />
        ) : (
          // Show search results
          <FlatList
            data={displayProducts}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            ListHeaderComponent={
              <Text style={[styles.resultsText, { color: theme.textSecondary }]}>
                {isSearching ? 'Searching...' : `${displayProducts.length} results for "${localQuery}"`}
              </Text>
            }
            renderItem={({ item }) => (
              <ProductCard product={item} variant="list" />
            )}
            ListEmptyComponent={
              isSearching ? (
                <View>
                  {[1, 2, 3].map(i => <SkeletonListItem key={i} />)}
                </View>
              ) : (
                <View style={styles.emptyContainer}>
                  <Ionicons name="search-outline" size={64} color={theme.textTertiary} />
                  <Text style={[styles.emptyTitle, { color: theme.text }]}>
                    No results found
                  </Text>
                  <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                    Try searching for something else
                  </Text>
                </View>
              )
            }
          />
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  content: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  clearFilter: {
    fontSize: 14,
    fontWeight: '500',
  },
  recentList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    gap: 6,
  },
  recentText: {
    fontSize: 14,
  },
  categoriesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  categoryCard: {
    width: '47%',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  categoryIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  categoryCount: {
    fontSize: 12,
  },
  productRow: {
    justifyContent: 'space-between',
  },
  productWrapper: {
    width: '48%',
    marginBottom: 16,
  },
  resultsText: {
    fontSize: 14,
    marginBottom: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 4,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
  },
});