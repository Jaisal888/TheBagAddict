export interface Review {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
  avatar?: string;
  verified: boolean;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  discountPrice?: number;
  rating: number;
  reviewsCount: number;
  images: string[];
  colors: string[];
  sizes: string[];
  stock: number;
  sku: string;
  specs: Record<string, string>;
  reviews: Review[];
  isTrending?: boolean;
  isNew?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedColor: string;
  selectedSize: string;
}

export interface Order {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  zipCode: string;
  items: {
    productId: string;
    productName: string;
    quantity: number;
    price: number;
    selectedColor: string;
    selectedSize: string;
    image: string;
  }[];
  totalAmount: number;
  discountAmount: number;
  shippingFee: number;
  finalTotal: number;
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled' | 'Returned';
  paymentMethod: string;
  trackingNumber: string;
  createdAt: string;
  estimatedDelivery: string;
}

export interface Coupon {
  code: string;
  type: 'percentage' | 'flat';
  value: number;
  minSpend?: number;
  isActive: boolean;
  description: string;
}

export interface BlogPost {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: string;
  date: string;
  author: string;
  authorRole: string;
  image: string;
  tags: string[];
  readTime: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  zipCode: string;
}

export interface CurrencyPreset {
  rate: number;
  symbol: string;
  name: string;
}

export const FRONTEND_CURRENCIES: Record<string, CurrencyPreset> = {
  INR: { rate: 1.0, symbol: '₹', name: 'Indian Rupee (INR)' },
  USD: { rate: 1 / 83.5, symbol: '$', name: 'US Dollar (USD)' },
  EUR: { rate: 0.92 / 83.5, symbol: '€', name: 'Euro (EUR)' },
  GBP: { rate: 0.79 / 83.5, symbol: '£', name: 'British Pound (GBP)' },
  JPY: { rate: 158.5 / 83.5, symbol: '¥', name: 'Japanese Yen (JPY)' },
  CAD: { rate: 1.37 / 83.5, symbol: 'C$', name: 'Canadian Dollar (CAD)' },
  AUD: { rate: 1.51 / 83.5, symbol: 'A$', name: 'Australian Dollar (AUD)' },
  AED: { rate: 3.67 / 83.5, symbol: 'د.إ', name: 'UAE Dirham (AED)' }
};

