
export interface Product {
  id: string;
  name: string;
  nameEn: string;
  price: number;
  originalPrice?: number;
  image: string;
  description: string;
  poeticDescription?: string;
  category: string;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
  reviewsCount: number;
  rating: number;
  soldOut?: boolean;
}

export interface CartItem extends Product {
  quantity: number;
}

export type ScreenType = 'welcome' | 'home' | 'menu' | 'detail' | 'cart' | 'profile' | 'checkout' | 'paymentSuccess' | 'coupons' | 'address_management' | 'address_selection';

export interface User {
  name: string;
  rank: string;
  points: number;
  avatar: string;
}
