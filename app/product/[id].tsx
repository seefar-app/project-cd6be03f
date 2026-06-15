import React, { useRef, useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView,
  Pressable,
  Animated,
  Dimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';

const { width } = Dimensions.get('window');

export default function ProductDetailScreen() {
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { fetchProductById, addToCart, getProductReviews } = useStore();
  
  const product = fetchProductById(id || '');
  const reviews = getProductReviews(id || '');
  
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);
  
  if (!product) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.notFound}>
          <Ionicons name="alert-circle-outline" size={64} color={theme.textTertiary} />
          <Text style={[styles.notFoundText, { color: theme.text }]}>Product not found</Text>
          <Button title="Go Back" onPress={() => router.back()} variant="outline" />
        </View>
      </View>
    );
  }
  
  const handleAddToCart = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    addToCart(product, quantity);
    router.back();
  };
  
  const handleQuantityChange = (delta: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const newQuantity = quantity + delta;
    if (newQuantity >= 1 && newQuantity <= product.stock) {
      setQuantity(newQuantity);
    }
  };
  
  const toggleFavorite = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsFavorite(!isFavorite);
  };
  
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable 
          style={[styles.headerButton, { backgroundColor: theme.surface }]}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </Pressable>
        <Pressable 
          style={[styles.headerButton, { backgroundColor: theme.surface }]}
          onPress={toggleFavorite}
        >
          <Ionicons 
            name={isFavorite ? "heart" : "heart-outline"} 
            size={24} 
            color={isFavorite ? theme.error : theme.text} 
          />
        </Pressable>
      </View>
      
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Animated.View style={{ opacity: fadeAnim }}>
          {/* Product Image */}
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: product.images[selectedImageIndex] }}
              style={styles.mainImage}
              contentFit="cover"
              transition={200}
            />
            {product.isOnSale && (
              <View style={styles.saleBadge}>
                <Badge label="Sale" variant="error" />
              </View>
            )}
          </View>
          
          {/* Image Thumbnails */}
          {product.images.length > 1 && (
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.thumbnailsContainer}
            >
              {product.images.map((image, index) => (
                <Pressable
                  key={index}
                  onPress={() => setSelectedImageIndex(index)}
                  style={[
                    styles.thumbnail,
                    { borderColor: index === selectedImageIndex ? theme.primary : theme.border }
                  ]}
                >
                  <Image
                    source={{ uri: image }}
                    style={styles.thumbnailImage}
                    contentFit="cover"
                  />
                </Pressable>
              ))}
            </ScrollView>
          )}
          
          {/* Product Info */}
          <Animated.View 
            style={[
              styles.infoContainer,
              { transform: [{ translateY: slideAnim }] }
            ]}
          >
            <View style={styles.categoryRow}>
              <Badge label={product.category} variant="primary" size="sm" />
              {product.stock < 10 && (
                <Text style={[styles.stockWarning, { color: theme.warning }]}>
                  Only {product.stock} left!
                </Text>
              )}
            </View>
            
            <Text style={[styles.productName, { color: theme.text }]}>{product.name}</Text>
            
            {/* Rating */}
            <View style={styles.ratingRow}>
              <View style={styles.stars}>
                {[1, 2, 3, 4, 5].map(star => (
                  <Ionicons
                    key={star}
                    name={star <= Math.round(product.rating) ? "star" : "star-outline"}
                    size={18}
                    color="#fbbf24"
                  />
                ))}
              </View>
              <Text style={[styles.ratingText, { color: theme.textSecondary }]}>
                {product.rating} ({product.reviewCount} reviews)
              </Text>
            </View>
            
            {/* Price */}
            <View style={styles.priceRow}>
              <Text style={[styles.price, { color: theme.primary }]}>
                ${product.price.toFixed(2)}
              </Text>
              {product.originalPrice && (
                <Text style={[styles.originalPrice, { color: theme.textTertiary }]}>
                  ${product.originalPrice.toFixed(2)}
                </Text>
              )}
              <Text style={[styles.unit, { color: theme.textTertiary }]}>
                / {product.unit}
              </Text>
            </View>
            
            {/* Description */}
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Description</Text>
            <Text style={[styles.description, { color: theme.textSecondary }]}>
              {product.description}
            </Text>
            
            {/* Reviews */}
            {reviews.length > 0 && (
              <>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  Reviews ({reviews.length})
                </Text>
                {reviews.slice(0, 2).map(review => (
                  <Card key={review.id} style={styles.reviewCard}>
                    <View style={styles.reviewHeader}>
                      <Avatar source={review.userAvatar} name={review.userName} size="sm" />
                      <View style={styles.reviewInfo}>
                        <Text style={[styles.reviewerName, { color: theme.text }]}>
                          {review.userName}
                        </Text>
                        <View style={styles.reviewStars}>
                          {[1, 2, 3, 4, 5].map(star => (
                            <Ionicons
                              key={star}
                              name={star <= review.rating ? "star" : "star-outline"}
                              size={12}
                              color="#fbbf24"
                            />
                          ))}
                        </View>
                      </View>
                    </View>
                    <Text style={[styles.reviewComment, { color: theme.textSecondary }]}>
                      {review.comment}
                    </Text>
                  </Card>
                ))}
              </>
            )}
          </Animated.View>
        </Animated.View>
      </ScrollView>
      
      {/* Bottom Action Bar */}
      <View style={[styles.actionBar, { paddingBottom: insets.bottom + 16, backgroundColor: theme.surface }]}>
        <View style={[styles.quantitySelector, { backgroundColor: theme.surfaceSecondary }]}>
          <Pressable 
            onPress={() => handleQuantityChange(-1)}
            style={styles.quantityButton}
          >
            <Ionicons name="remove" size={20} color={theme.text} />
          </Pressable>
          <Text style={[styles.quantityText, { color: theme.text }]}>{quantity}</Text>
          <Pressable 
            onPress={() => handleQuantityChange(1)}
            style={styles.quantityButton}
          >
            <Ionicons name="add" size={20} color={theme.primary} />
          </Pressable>
        </View>
        <View style={styles.addButtonContainer}>
          <Button
            title={`Add to Cart · $${(product.price * quantity).toFixed(2)}`}
            onPress={handleAddToCart}
            size="lg"
            icon="cart-outline"
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 8,
    zIndex: 100,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  scrollContent: {
    paddingBottom: 140,
  },
  imageContainer: {
    width: width,
    height: width,
    position: 'relative',
  },
  mainImage: {
    width: '100%',
    height: '100%',
  },
  saleBadge: {
    position: 'absolute',
    top: 100,
    left: 20,
  },
  thumbnailsContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
  },
  thumbnail: {
    width: 60,
    height: 60,
    borderRadius: 12,
    borderWidth: 2,
    overflow: 'hidden',
    marginRight: 8,
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  infoContainer: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  stockWarning: {
    fontSize: 13,
    fontWeight: '500',
  },
  productName: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 8,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  stars: {
    flexDirection: 'row',
    marginRight: 8,
  },
  ratingText: {
    fontSize: 14,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 24,
  },
  price: {
    fontSize: 28,
    fontWeight: '700',
  },
  originalPrice: {
    fontSize: 18,
    textDecorationLine: 'line-through',
    marginLeft: 12,
  },
  unit: {
    fontSize: 16,
    marginLeft: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    marginTop: 8,
  },
  description: {
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 16,
  },
  reviewCard: {
    marginBottom: 12,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  reviewInfo: {
    marginLeft: 10,
  },
  reviewerName: {
    fontSize: 14,
    fontWeight: '600',
  },
  reviewStars: {
    flexDirection: 'row',
    marginTop: 2,
  },
  reviewComment: {
    fontSize: 14,
    lineHeight: 20,
  },
  actionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
    gap: 16,
  },
  quantitySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 4,
  },
  quantityButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityText: {
    fontSize: 18,
    fontWeight: '600',
    minWidth: 32,
    textAlign: 'center',
  },
  addButtonContainer: {
    flex: 1,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  notFoundText: {
    fontSize: 18,
    fontWeight: '500',
  },
});