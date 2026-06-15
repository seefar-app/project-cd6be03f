export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  addresses: Address[];
  preferences: UserPreferences;
  createdAt: Date;
}

export interface Address {
  id: string;
  label: string;
  street: string;
  city: string;
  postalCode: string;
  isDefault: boolean;
}

export interface UserPreferences {
  notifications: boolean;
  darkMode: boolean;
  language: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  originalPrice?: number;
  description: string;
  images: string[];
  stock: number;
  rating: number;
  reviewCount: number;
  unit: string;
  isFeatured?: boolean;
  isOnSale?: boolean;
}

export interface Offer {
  id: string;
  title: string;
  description: string;
  discount: number;
  discountType: 'percentage' | 'fixed';
  products: string[];
  validFrom: Date;
  validUntil: Date;
  image: string;
  backgroundColor: string;
}

export interface Pack {
  id: string;
  name: string;
  description: string;
  products: PackProduct[];
  bundlePrice: number;
  originalPrice: number;
  savings: number;
  image: string;
}

export interface PackProduct {
  productId: string;
  quantity: number;
}

export interface CartItem {
  id: string;
  productId: string;
  product: Product;
  quantity: number;
  addedAt: Date;
}

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  totalPrice: number;
  status: OrderStatus;
  paymentMethod: string;
  deliveryAddress: Address;
  estimatedDelivery?: Date;
  createdAt: Date;
  updatedAt: Date;
  statusHistory: StatusUpdate[];
}

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
}

export type OrderStatus = 
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'ready_for_pickup'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface StatusUpdate {
  status: OrderStatus;
  timestamp: Date;
  note?: string;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment: string;
  createdAt: Date;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  productCount: number;
}

export interface StoreInfo {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  hours: StoreHours[];
  location: {
    latitude: number;
    longitude: number;
  };
  description: string;
  image: string;
}

export interface StoreHours {
  day: string;
  open: string;
  close: string;
  isClosed: boolean;
}