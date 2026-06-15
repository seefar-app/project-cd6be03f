import { create } from 'zustand';
import * as Crypto from 'expo-crypto';
import { User, Address } from '@/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  authError: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  initializeAuth: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => void;
  clearError: () => void;
}

const mockUser: User = {
  id: Crypto.randomUUID(),
  name: 'Sarah Johnson',
  email: 'sarah@example.com',
  phone: '+1 234 567 8900',
  avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
  addresses: [
    {
      id: Crypto.randomUUID(),
      label: 'Home',
      street: '123 Main Street, Apt 4B',
      city: 'New York',
      postalCode: '10001',
      isDefault: true,
    },
    {
      id: Crypto.randomUUID(),
      label: 'Work',
      street: '456 Business Ave, Floor 12',
      city: 'New York',
      postalCode: '10002',
      isDefault: false,
    },
  ],
  preferences: {
    notifications: true,
    darkMode: false,
    language: 'en',
  },
  createdAt: new Date(),
};

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  authError: null,

  login: async (email: string, password: string) => {
    try {
      set({ isLoading: true, authError: null });
      
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      // Mock validation
      if (!email.includes('@')) {
        set({ authError: 'Please enter a valid email address', isLoading: false });
        return false;
      }
      
      if (password.length < 6) {
        set({ authError: 'Password must be at least 6 characters', isLoading: false });
        return false;
      }
      
      set({
        user: { ...mockUser, email },
        isAuthenticated: true,
        isLoading: false,
        authError: null,
      });
      
      return true;
    } catch (error) {
      set({ 
        authError: 'Login failed. Please try again.', 
        isLoading: false 
      });
      return false;
    }
  },

  signup: async (name: string, email: string, password: string) => {
    try {
      set({ isLoading: true, authError: null });
      
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      if (!name.trim()) {
        set({ authError: 'Please enter your name', isLoading: false });
        return false;
      }
      
      if (!email.includes('@')) {
        set({ authError: 'Please enter a valid email address', isLoading: false });
        return false;
      }
      
      if (password.length < 6) {
        set({ authError: 'Password must be at least 6 characters', isLoading: false });
        return false;
      }
      
      const newUser: User = {
        ...mockUser,
        id: Crypto.randomUUID(),
        name,
        email,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=16a34a&color=fff&size=200`,
        addresses: [],
        createdAt: new Date(),
      };
      
      set({
        user: newUser,
        isAuthenticated: true,
        isLoading: false,
        authError: null,
      });
      
      return true;
    } catch (error) {
      set({ 
        authError: 'Signup failed. Please try again.', 
        isLoading: false 
      });
      return false;
    }
  },

  logout: () => {
    set({
      user: null,
      isAuthenticated: false,
      authError: null,
    });
  },

  initializeAuth: async () => {
    try {
      set({ isLoading: true });
      // Simulate checking stored credentials
      await new Promise((resolve) => setTimeout(resolve, 1000));
      set({ isLoading: false });
    } catch (error) {
      set({ isLoading: false });
    }
  },

  updateProfile: (updates: Partial<User>) => {
    const { user } = get();
    if (user) {
      set({ user: { ...user, ...updates } });
    }
  },

  clearError: () => {
    set({ authError: null });
  },
}));