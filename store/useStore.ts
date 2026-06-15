import { create } from 'zustand';
import * as Crypto from 'expo-crypto';
import { 
  Product, 
  CartItem, 
  Order, 
  Offer, 
  Pack, 
  Category,
  OrderStatus,
  Address,
  Review
} from '@/types';

interface StoreState {
  // Products
  products: Product[];
  featuredProducts: Product[];
  isLoadingProducts: boolean;
  
  // Categories
  categories: Category[];
  selectedCategory: string | null;
  
  // Offers & Packs
  offers: Offer[];
  packs: Pack[];
  
  // Cart
  cart: CartItem[];
  cartTotal: number;
  cartItemCount: number;
  
  // Orders
  orders: Order[];
  currentOrder: Order | null;
  
  // Search
  searchQuery: string;
  searchResults: Product[];
  
  // Actions
  fetchProducts: () => Promise<void>;
  fetchProductById: (id: string) => Product | undefined;
  searchProducts: (query: string) => void;
  filterByCategory: (categoryId: string | null) => void;
  
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  
  createOrder: (address: Address, paymentMethod: string) => Promise<Order>;
  fetchOrders: () => Promise<void>;
  getOrderById: (id: string) => Order | undefined;
  
  getProductReviews: (productId: string) => Review[];
}

// Mock Data
const mockCategories: Category[] = [
  { id: 'fruits', name: 'Fruits', icon: '🍎', color: '#ef4444', productCount: 24 },
  { id: 'vegetables', name: 'Vegetables', icon: '🥬', color: '#22c55e', productCount: 32 },
  { id: 'dairy', name: 'Dairy', icon: '🥛', color: '#3b82f6', productCount: 18 },
  { id: 'meat', name: 'Meat', icon: '🥩', color: '#dc2626', productCount: 15 },
  { id: 'bakery', name: 'Bakery', icon: '🍞', color: '#f59e0b', productCount: 21 },
  { id: 'beverages', name: 'Beverages', icon: '🥤', color: '#8b5cf6', productCount: 28 },
  { id: 'snacks', name: 'Snacks', icon: '🍿', color: '#ec4899', productCount: 35 },
  { id: 'frozen', name: 'Frozen', icon: '🧊', color: '#06b6d4', productCount: 19 },
];

const mockProducts: Product[] = [
  {
    id: Crypto.randomUUID(),
    name: 'Organic Bananas',
    sku: 'BAN-001',
    category: 'fruits',
    price: 2.99,
    originalPrice: 3.99,
    description: 'Fresh organic bananas, perfect for smoothies or a healthy snack. Rich in potassium and natural energy.',
    images: [
      'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=800',
      'https://images.unsplash.com/photo-1603833665858-e61d17a86224?w=800',
    ],
    stock: 150,
    rating: 4.8,
    reviewCount: 234,
    unit: 'bunch',
    isFeatured: true,
    isOnSale: true,
  },
  {
    id: Crypto.randomUUID(),
    name: 'Fresh Strawberries',
    sku: 'STR-001',
    category: 'fruits',
    price: 4.99,
    description: 'Sweet and juicy strawberries, hand-picked for maximum freshness. Perfect for desserts.',
    images: [
      'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=800',
    ],
    stock: 80,
    rating: 4.9,
    reviewCount: 189,
    unit: 'pack',
    isFeatured: true,
  },
  {
    id: Crypto.randomUUID(),
    name: 'Baby Spinach',
    sku: 'SPN-001',
    category: 'vegetables',
    price: 3.49,
    description: 'Tender baby spinach leaves, pre-washed and ready to eat. Great for salads and smoothies.',
    images: [
      'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=800',
    ],
    stock: 65,
    rating: 4.7,
    reviewCount: 156,
    unit: 'bag',
    isFeatured: true,
  },
  {
    id: Crypto.randomUUID(),
    name: 'Avocados',
    sku: 'AVO-001',
    category: 'vegetables',
    price: 1.99,
    originalPrice: 2.49,
    description: 'Perfectly ripe Hass avocados. Creamy texture, ideal for guacamole or toast.',
    images: [
      'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=800',
    ],
    stock: 120,
    rating: 4.6,
    reviewCount: 298,
    unit: 'each',
    isOnSale: true,
  },
  {
    id: Crypto.randomUUID(),
    name: 'Whole Milk',
    sku: 'MLK-001',
    category: 'dairy',
    price: 4.29,
    description: 'Farm-fresh whole milk from grass-fed cows. Rich, creamy, and full of nutrients.',
    images: [
      'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=800',
    ],
    stock: 200,
    rating: 4.8,
    reviewCount: 412,
    unit: 'gallon',
    isFeatured: true,
  },
  {
    id: Crypto.randomUUID(),
    name: 'Greek Yogurt',
    sku: 'YOG-001',
    category: 'dairy',
    price: 5.99,
    description: 'Thick and creamy Greek yogurt. High in protein, perfect for breakfast.',
    images: [
      'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=800',
    ],
    stock: 90,
    rating: 4.7,
    reviewCount: 178,
    unit: 'tub',
  },
  {
    id: Crypto.randomUUID(),
    name: 'Sourdough Bread',
    sku: 'BRD-001',
    category: 'bakery',
    price: 5.49,
    description: 'Artisan sourdough bread, baked fresh daily. Crispy crust with a soft, tangy interior.',
    images: [
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800',
    ],
    stock: 40,
    rating: 4.9,
    reviewCount: 267,
    unit: 'loaf',
    isFeatured: true,
  },
  {
    id: Crypto.randomUUID(),
    name: 'Orange Juice',
    sku: 'OJ-001',
    category: 'beverages',
    price: 6.99,
    originalPrice: 8.49,
    description: 'Freshly squeezed orange juice. No added sugar, just pure citrus goodness.',
    images: [
      'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=800',
    ],
    stock: 75,
    rating: 4.8,
    reviewCount: 189,
    unit: '64 oz',
    isOnSale: true,
  },
  {
    id: Crypto.randomUUID(),
    name: 'Chicken Breast',
    sku: 'CHK-001',
    category: 'meat',
    price: 9.99,
    description: 'Premium boneless, skinless chicken breast. Lean protein for healthy meals.',
    images: [
      'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=800',
    ],
    stock: 55,
    rating: 4.6,
    reviewCount: 145,
    unit: 'lb',
  },
  {
    id: Crypto.randomUUID(),
    name: 'Mixed Nuts',
    sku: 'NUT-001',
    category: 'snacks',
    price: 8.99,
    description: 'Premium blend of almonds, cashews, and walnuts. Lightly salted.',
    images: [
      'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=800',
    ],
    stock: 85,
    rating: 4.7,
    reviewCount: 201,
    unit: 'bag',
    isFeatured: true,
  },
  {
    id: Crypto.randomUUID(),
    name: 'Ice Cream',
    sku: 'ICE-001',
    category: 'frozen',
    price: 5.99,
    originalPrice: 7.49,
    description: 'Premium vanilla bean ice cream. Made with real Madagascar vanilla.',
    images: [
      'https://images.unsplash.com/photo-1497034825429-c343d7c6a68a?w=800',
    ],
    stock: 60,
    rating: 4.9,
    reviewCount: 324,
    unit: 'pint',
    isOnSale: true,
  },
  {
    id: Crypto.randomUUID(),
    name: 'Fresh Salmon',
    sku: 'SAL-001',
    category: 'meat',
    price: 14.99,
    description: 'Wild-caught Atlantic salmon. Rich in omega-3 fatty acids.',
    images: [
      'https://images.unsplash.com/photo-1574781330855-d0db8cc6a79c?w=800',
    ],
    stock: 30,
    rating: 4.8,
    reviewCount: 167,
    unit: 'lb',
    isFeatured: true,
  },
];

const mockOffers: Offer[] = [
  {
    id: Crypto.randomUUID(),
    title: 'Fresh Produce Sale',
    description: 'Get 25% off all fruits and vegetables this week!',
    discount: 25,
    discountType: 'percentage',
    products: mockProducts.filter(p => p.category === 'fruits' || p.category === 'vegetables').map(p => p.id),
    validFrom: new Date(),
    validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800',
    backgroundColor: '#dcfce7',
  },
  {
    id: Crypto.randomUUID(),
    title: 'Dairy Days',
    description: 'Save $2 on milk, yogurt, and cheese',
    discount: 2,
    discountType: 'fixed',
    products: mockProducts.filter(p => p.category === 'dairy').map(p => p.id),
    validFrom: new Date(),
    validUntil: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=800',
    backgroundColor: '#dbeafe',
  },
  {
    id: Crypto.randomUUID(),
    title: 'Weekend BBQ Special',
    description: '20% off all meats and snacks',
    discount: 20,
    discountType: 'percentage',
    products: mockProducts.filter(p => p.category === 'meat' || p.category === 'snacks').map(p => p.id),
    validFrom: new Date(),
    validUntil: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    image: 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=800',
    backgroundColor: '#fef3c7',
  },
];

const mockPacks: Pack[] = [
  {
    id: Crypto.randomUUID(),
    name: 'Breakfast Bundle',
    description: 'Everything you need for a perfect breakfast',
    products: [
      { productId: mockProducts[4].id, quantity: 1 },
      { productId: mockProducts[5].id, quantity: 1 },
      { productId: mockProducts[7].id, quantity: 1 },
    ],
    bundlePrice: 14.99,
    originalPrice: 17.27,
    savings: 2.28,
    image: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=800',
  },
  {
    id: Crypto.randomUUID(),
    name: 'Healthy Snack Pack',
    description: 'Nutritious snacks for the whole family',
    products: [
      { productId: mockProducts[0].id, quantity: 2 },
      { productId: mockProducts[1].id, quantity: 1 },
      { productId: mockProducts[9].id, quantity: 1 },
    ],
    bundlePrice: 18.99,
    originalPrice: 22.96,
    savings: 3.97,
    image: 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=800',
  },
];

const mockReviews: Review[] = [
  {
    id: Crypto.randomUUID(),
    productId: mockProducts[0].id,
    userId: '1',
    userName: 'John D.',
    userAvatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    rating: 5,
    comment: 'These bananas are always perfectly ripe! Great quality.',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  },
  {
    id: Crypto.randomUUID(),
    productId: mockProducts[0].id,
    userId: '2',
    userName: 'Maria S.',
    userAvatar: 'https://randomuser.me/api/portraits/women/28.jpg',
    rating: 4,
    comment: 'Good bananas, sometimes they arrive a bit green but ripen well.',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
  },
];

export const useStore = create<StoreState>((set, get) => ({
  // Initial state
  products: mockProducts,
  featuredProducts: mockProducts.filter(p => p.isFeatured),
  isLoadingProducts: false,
  categories: mockCategories,
  selectedCategory: null,
  offers: mockOffers,
  packs: mockPacks,
  cart: [],
  cartTotal: 0,
  cartItemCount: 0,
  orders: [],
  currentOrder: null,
  searchQuery: '',
  searchResults: [],

  // Product actions
  fetchProducts: async () => {
    try {
      set({ isLoadingProducts: true });
      await new Promise(resolve => setTimeout(resolve, 800));
      set({ 
        products: mockProducts,
        featuredProducts: mockProducts.filter(p => p.isFeatured),
        isLoadingProducts: false 
      });
    } catch (error) {
      set({ isLoadingProducts: false });
    }
  },

  fetchProductById: (id: string) => {
    return get().products.find(p => p.id === id);
  },

  searchProducts: (query: string) => {
    const { products } = get();
    const lowercaseQuery = query.toLowerCase();
    const results = products.filter(
      p => p.name.toLowerCase().includes(lowercaseQuery) ||
           p.category.toLowerCase().includes(lowercaseQuery) ||
           p.description.toLowerCase().includes(lowercaseQuery)
    );
    set({ searchQuery: query, searchResults: results });
  },

  filterByCategory: (categoryId: string | null) => {
    set({ selectedCategory: categoryId });
  },

  // Cart actions
  addToCart: (product: Product, quantity: number = 1) => {
    const { cart } = get();
    const existingItem = cart.find(item => item.productId === product.id);
    
    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      get().updateCartQuantity(existingItem.id, newQuantity);
    } else {
      const newItem: CartItem = {
        id: Crypto.randomUUID(),
        productId: product.id,
        product,
        quantity,
        addedAt: new Date(),
      };
      const newCart = [...cart, newItem];
      const total = newCart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
      const count = newCart.reduce((sum, item) => sum + item.quantity, 0);
      set({ cart: newCart, cartTotal: total, cartItemCount: count });
    }
  },

  removeFromCart: (cartItemId: string) => {
    const { cart } = get();
    const newCart = cart.filter(item => item.id !== cartItemId);
    const total = newCart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const count = newCart.reduce((sum, item) => sum + item.quantity, 0);
    set({ cart: newCart, cartTotal: total, cartItemCount: count });
  },

  updateCartQuantity: (cartItemId: string, quantity: number) => {
    const { cart } = get();
    if (quantity <= 0) {
      get().removeFromCart(cartItemId);
      return;
    }
    const newCart = cart.map(item =>
      item.id === cartItemId ? { ...item, quantity } : item
    );
    const total = newCart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const count = newCart.reduce((sum, item) => sum + item.quantity, 0);
    set({ cart: newCart, cartTotal: total, cartItemCount: count });
  },

  clearCart: () => {
    set({ cart: [], cartTotal: 0, cartItemCount: 0 });
  },

  // Order actions
  createOrder: async (address: Address, paymentMethod: string) => {
    const { cart, cartTotal } = get();
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const deliveryFee = cartTotal > 50 ? 0 : 4.99;
    
    const order: Order = {
      id: Crypto.randomUUID(),
      userId: '1',
      items: cart.map(item => ({
        productId: item.productId,
        name: item.product.name,
        image: item.product.images[0],
        price: item.product.price,
        quantity: item.quantity,
      })),
      subtotal: cartTotal,
      deliveryFee,
      discount: 0,
      totalPrice: cartTotal + deliveryFee,
      status: 'pending',
      paymentMethod,
      deliveryAddress: address,
      estimatedDelivery: new Date(Date.now() + 2 * 60 * 60 * 1000),
      createdAt: new Date(),
      updatedAt: new Date(),
      statusHistory: [
        { status: 'pending', timestamp: new Date(), note: 'Order placed successfully' },
      ],
    };
    
    const { orders } = get();
    set({ 
      orders: [order, ...orders], 
      currentOrder: order,
      cart: [],
      cartTotal: 0,
      cartItemCount: 0,
    });
    
    // Simulate order confirmation after 3 seconds
    setTimeout(() => {
      const updatedOrder: Order = {
        ...order,
        status: 'confirmed',
        updatedAt: new Date(),
        statusHistory: [
          ...order.statusHistory,
          { status: 'confirmed', timestamp: new Date(), note: 'Order confirmed by store' },
        ],
      };
      set(state => ({
        orders: state.orders.map(o => o.id === order.id ? updatedOrder : o),
        currentOrder: state.currentOrder?.id === order.id ? updatedOrder : state.currentOrder,
      }));
    }, 3000);
    
    return order;
  },

  fetchOrders: async () => {
    await new Promise(resolve => setTimeout(resolve, 500));
    // Orders are already in state from createOrder
  },

  getOrderById: (id: string) => {
    return get().orders.find(o => o.id === id);
  },

  getProductReviews: (productId: string) => {
    return mockReviews.filter(r => r.productId === productId);
  },
}));