import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// 数据库表类型定义
export type Tables = {
  products: {
    id: string;
    name: string;
    name_en: string | null;
    price: number;
    original_price: number | null;
    image: string;
    description: string | null;
    poetic_description: string | null;
    category_id: string | null;
    calories: number;
    carbs: number;
    protein: number;
    fat: number;
    reviews_count: number;
    rating: number;
    sold_out: boolean;
    sort_order: number;
    created_at: string;
    updated_at: string;
  };
  categories: {
    id: string;
    name: string;
    icon: string;
    sort_order: number;
    created_at: string;
  };
  user_profiles: {
    id: string;
    name: string | null;
    phone: string | null;
    avatar: string | null;
    rank: string;
    points: number;
    created_at: string;
    updated_at: string;
  };
  addresses: {
    id: string;
    user_id: string;
    name: string;
    phone: string;
    tag: string;
    detail: string;
    is_default: boolean;
    created_at: string;
    updated_at: string;
  };
  orders: {
    id: string;
    order_no: string;
    user_id: string;
    status: 'payment' | 'pickup' | 'processing' | 'completed' | 'cancelled';
    delivery_type: 'delivery' | 'pickup';
    shop_name: string | null;
    address: string | null;
    consignee: string | null;
    phone: string | null;
    pickup_code: string | null;
    total_amount: number;
    delivery_fee: number;
    discount: number;
    payment_method: string | null;
    paid_at: string | null;
    created_at: string;
    updated_at: string;
  };
  order_items: {
    id: string;
    order_id: string;
    product_id: string | null;
    product_name: string;
    product_image: string | null;
    price: number;
    quantity: number;
    created_at: string;
  };
  order_logistics: {
    id: string;
    order_id: string;
    description: string;
    logged_at: string;
    is_completed: boolean;
  };
  coupons: {
    id: string;
    code: string | null;
    name: string;
    description: string | null;
    discount_type: 'fixed' | 'percentage';
    discount_value: number;
    min_amount: number;
    valid_from: string;
    valid_until: string | null;
    usage_limit: number | null;
    used_count: number;
    created_at: string;
  };
  user_coupons: {
    id: string;
    user_id: string;
    coupon_id: string;
    is_used: boolean;
    used_at: string | null;
    created_at: string;
  };
};
