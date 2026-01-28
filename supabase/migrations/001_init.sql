-- =====================================================
-- 面包店小程序 Supabase 数据库迁移脚本
-- 请在 Supabase SQL Editor 中执行此脚本
-- =====================================================

-- 1. 分类表
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(50) NOT NULL,
  icon VARCHAR(50) DEFAULT 'bakery_dining',
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. 商品表
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  name_en VARCHAR(100),
  price DECIMAL(10,2) NOT NULL,
  original_price DECIMAL(10,2),
  image TEXT NOT NULL,
  description TEXT,
  poetic_description TEXT,
  category_id UUID REFERENCES categories(id),
  calories INT DEFAULT 0,
  carbs INT DEFAULT 0,
  protein DECIMAL(5,2) DEFAULT 0,
  fat DECIMAL(5,2) DEFAULT 0,
  reviews_count INT DEFAULT 0,
  rating DECIMAL(2,1) DEFAULT 5.0,
  sold_out BOOLEAN DEFAULT FALSE,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. 用户扩展表 (关联 Supabase Auth)
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(50),
  phone VARCHAR(20),
  avatar TEXT,
  rank VARCHAR(20) DEFAULT '普通会员',
  points INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. 地址表
CREATE TABLE IF NOT EXISTS addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(50) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  tag VARCHAR(20) DEFAULT '其他',
  detail TEXT NOT NULL,
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. 优惠券表
CREATE TABLE IF NOT EXISTS coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(50) UNIQUE,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  discount_type VARCHAR(20) NOT NULL, -- 'fixed' 或 'percentage'
  discount_value DECIMAL(10,2) NOT NULL,
  min_amount DECIMAL(10,2) DEFAULT 0,
  valid_from TIMESTAMPTZ DEFAULT NOW(),
  valid_until TIMESTAMPTZ,
  usage_limit INT,
  used_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. 用户优惠券关联表
CREATE TABLE IF NOT EXISTS user_coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  coupon_id UUID REFERENCES coupons(id) ON DELETE CASCADE,
  is_used BOOLEAN DEFAULT FALSE,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. 订单表
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_no VARCHAR(50) UNIQUE NOT NULL,
  user_id UUID REFERENCES auth.users(id),
  status VARCHAR(20) DEFAULT 'payment', -- payment, pickup, processing, completed, cancelled
  delivery_type VARCHAR(20) DEFAULT 'delivery', -- delivery, pickup
  shop_name VARCHAR(100),
  address TEXT,
  consignee VARCHAR(50),
  phone VARCHAR(20),
  pickup_code VARCHAR(20),
  total_amount DECIMAL(10,2) NOT NULL,
  delivery_fee DECIMAL(10,2) DEFAULT 0,
  discount DECIMAL(10,2) DEFAULT 0,
  payment_method VARCHAR(20),
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. 订单商品表
CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID,
  product_name VARCHAR(100) NOT NULL,
  product_image TEXT,
  price DECIMAL(10,2) NOT NULL,
  quantity INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. 物流追踪表
CREATE TABLE IF NOT EXISTS order_logistics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  logged_at TIMESTAMPTZ DEFAULT NOW(),
  is_completed BOOLEAN DEFAULT FALSE
);

-- =====================================================
-- Row Level Security (RLS) 策略
-- =====================================================

-- 启用 RLS
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_logistics ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_coupons ENABLE ROW LEVEL SECURITY;

-- 商品和分类：所有人可读
CREATE POLICY "公开读取商品" ON products FOR SELECT USING (true);
CREATE POLICY "公开读取分类" ON categories FOR SELECT USING (true);
CREATE POLICY "公开读取优惠券" ON coupons FOR SELECT USING (true);

-- 用户资料：仅本人可读写
CREATE POLICY "用户读取自己资料" ON user_profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "用户更新自己资料" ON user_profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "用户插入自己资料" ON user_profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- 地址：仅本人可读写
CREATE POLICY "用户读取自己地址" ON addresses FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "用户管理自己地址" ON addresses FOR ALL USING (auth.uid() = user_id);

-- 订单：仅本人可读写
CREATE POLICY "用户读取自己订单" ON orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "用户创建订单" ON orders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "用户更新自己订单" ON orders FOR UPDATE USING (auth.uid() = user_id);

-- 订单商品：跟随订单权限
CREATE POLICY "用户读取订单商品" ON order_items FOR SELECT 
  USING (EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()));
CREATE POLICY "用户创建订单商品" ON order_items FOR INSERT 
  WITH CHECK (EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()));

-- 物流信息：跟随订单权限
CREATE POLICY "用户读取物流" ON order_logistics FOR SELECT 
  USING (EXISTS (SELECT 1 FROM orders WHERE orders.id = order_logistics.order_id AND orders.user_id = auth.uid()));

-- 用户优惠券：仅本人可读写
CREATE POLICY "用户读取自己优惠券" ON user_coupons FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "用户使用优惠券" ON user_coupons FOR UPDATE USING (auth.uid() = user_id);

-- =====================================================
-- 初始化数据
-- =====================================================

-- 插入分类
INSERT INTO categories (name, icon, sort_order) VALUES
  ('热销榜单', 'bakery_dining', 0),
  ('硬欧', 'bakery_dining', 1),
  ('软欧', 'breakfast_dining', 2),
  ('吐司', 'toast', 3),
  ('点心', 'cookie', 4),
  ('醇香饮品', 'coffee', 5)
ON CONFLICT DO NOTHING;

-- 插入商品
INSERT INTO products (name, name_en, price, original_price, image, description, poetic_description, calories, carbs, protein, fat, reviews_count, rating, sort_order) VALUES
  ('海盐羊角面包', 'Sea Salt Croissant', 18.00, NULL, 
   'https://lh3.googleusercontent.com/aida-public/AB6AXuA-36pG_CL1-0WU3JWRVCNnpDUHMQn--Tv3WdT52wPErYfLC-0OKDoqNB-tUGNBcfm7GsKN10VU0Rci2vW23fWBpZYgGOpzzI2lqYW4192jqU-gCL0QVlJxCb913ihji9Pkk-3oDgpTOynqGnqx70GtdN-KmtdncwB9BULC5XtuOaLzKy-BsQvN0XMSNqquuSPMFspKnaAuiCx1xKrNvFk5hLJoR29vVhWIgqz37N6LEzXCmjgOJNLZfU4LszDWe0CjIv9HXkEZWVM',
   '精选法国进口海盐，外酥里嫩，奶香浓郁，回味无穷。',
   '层层酥脆，裹挟着法国发酵黄油的醇厚奶香，尾韵带出一抹海盐的清冷清甜。',
   240, 28, 5.2, 12, 128, 5.0, 1),
  ('招牌酸面团面包', 'Sourdough Loaf', 45.00, NULL,
   'https://lh3.googleusercontent.com/aida-public/AB6AXuCaAy6spsqbaaTnaTsNqXLJbxQRqpEyEZdQSRUzAgWHDWgdfQCIZN-BnFTD7M6j7-gjW9MstjdoNEQLqInFAG8vnujjtZCd4arwS7dA6ZvjwhRXRsAZpi7oTmYBsIoKTA6ilepgT2wpgeuV9Vj864QgJJ1o1Hyzl0_B5WSzqTzI3crN24yhULkV-I0Yjg5rQhMNcHoC6x_WjeRaPcK8RzWlR9r9PlaaHRkKt4faAsqVg8KRKgYCeCFaZ7sidAEHmFL3QS74smNlVmg',
   '自然发酵，外皮松脆，内部柔韧带微酸。',
   NULL, 320, 65, 10, 2, 85, 4.8, 2),
  ('全麦核桃吐司', 'Walnut Whole Wheat', 28.00, NULL,
   'https://lh3.googleusercontent.com/aida-public/AB6AXuCzzdNSp1jJoA8-HT_J3vfyxorTkV-eEGcGQheVfhjm5T52_TuWpaehwMztPRn35KMhvBEYSW5yqf2MmvXcZCUT9_R0Qtu86ei5sOgtcsnL-JgHS9L_uRbvSU8YaOfuKDMK0iNvOgPw8K_4k9OP8vLAxbBTlPqSe5T_T4He81prNupTBi2l1xtZJtWoR0Jw84pAUe3DgdXNmExOU0loP2IZ4I-RNuuzQBOKcytytvyn1Ko-1uX4xugZSRGhIpBPaw9dGzNyPp-MyT4',
   '优质全麦粉，搭配大颗加州核桃，营养健康的首选。',
   NULL, 280, 45, 8, 6, 56, 4.5, 3),
  ('草莓奶油蛋糕', 'Strawberry Cake', 35.00, 42.00,
   'https://lh3.googleusercontent.com/aida-public/AB6AXuC29s6j-qJVlF7ofb7_SDAcRL7b4-iz39TVDgS5CRrY3dVYQLBD8nrPJ39hdBgZnmV7AkL9dJFjUxEFeJsY3ZL2X1y6cFAQmScEJNzMyzYz1CkPZG2vlLtNOjzvxXi6vflYBRatWuudzL_JgBN75GnQNNI9WmOTl_NDhLZpKHUGYW2HbC8eUU8okkzjN4FQdY_N-ZlpJ7MHd_6HdVxH_t14W_iv9GFo5DMhfzpZxLR9JQKV7B0yIUx9gatH72xhFgZOFtLg_zn91gM',
   '新鲜采摘草莓，轻盈动物奶油，细腻绵软。',
   NULL, 450, 55, 4, 22, 230, 5.0, 4),
  ('熔岩黑巧马芬', 'Lava Chocolate Muffin', 18.00, NULL,
   'https://lh3.googleusercontent.com/aida-public/AB6AXuACNWCcTu3JC5e7WyxJe7b_Dq4OEyLJd764y2csvxLWKIfWOXjQiHxdVBMnKLxUlnz363uZwOL3LJX7gH3nNgPjAXYna_js4PVK9S1ZKg34Hi_5BjO-MDkF-X4rSSsdBu6REqW4oQIId6DyTuZIBwgEF5TQKwiO1IuDGoFOkIt5p5rNdUs2THYofKb3K8tSrtlGsslTEfWXSOWnpT6POYQRtzkjTSfLk5gKC6x-PROBOfdxqwJAXtnpIgQBe9FRxGGuRDFfpc3zJtM',
   '70%黑巧克力芯，加热后口感极佳，浓醇丝滑。',
   NULL, 380, 40, 5, 18, 145, 4.7, 5)
ON CONFLICT DO NOTHING;

-- 插入示例优惠券
INSERT INTO coupons (code, name, description, discount_type, discount_value, min_amount, valid_until) VALUES
  ('NEW10', '新人专享券', '新用户首单立减10元', 'fixed', 10.00, 30.00, NOW() + INTERVAL '30 days'),
  ('BAKE20', '烘焙节特惠', '全场满50减20', 'fixed', 20.00, 50.00, NOW() + INTERVAL '7 days'),
  ('VIP15', 'VIP专属折扣', '会员专属8.5折', 'percentage', 15.00, 0, NOW() + INTERVAL '90 days')
ON CONFLICT DO NOTHING;

-- =====================================================
-- 触发器：自动创建用户资料
-- =====================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, name, avatar)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', '烘焙爱好者'),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', 'https://api.dicebear.com/7.x/avataaars/svg?seed=' || NEW.id)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 创建触发器 (如果不存在)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
