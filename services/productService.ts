import { supabase, Tables } from './supabase';

export type Product = Tables['products'] & {
    category?: Tables['categories'];
};

// 获取所有商品
export const getProducts = async (): Promise<Product[]> => {
    const { data, error } = await supabase
        .from('products')
        .select('*, category:categories(*)')
        .order('sort_order', { ascending: true });

    if (error) throw error;
    return data || [];
};

// 获取单个商品
export const getProductById = async (id: string): Promise<Product | null> => {
    const { data, error } = await supabase
        .from('products')
        .select('*, category:categories(*)')
        .eq('id', id)
        .single();

    if (error) throw error;
    return data;
};

// 按分类获取商品
export const getProductsByCategory = async (categoryName: string): Promise<Product[]> => {
    // 首先获取分类ID
    const { data: categories } = await supabase
        .from('categories')
        .select('id')
        .eq('name', categoryName);

    if (!categories || categories.length === 0) {
        return [];
    }

    const categoryIds = categories.map(c => c.id);

    const { data, error } = await supabase
        .from('products')
        .select('*, category:categories(*)')
        .in('category_id', categoryIds)
        .order('sort_order', { ascending: true });

    if (error) throw error;
    return data || [];
};

// 搜索商品
export const searchProducts = async (query: string): Promise<Product[]> => {
    const { data, error } = await supabase
        .from('products')
        .select('*, category:categories(*)')
        .or(`name.ilike.%${query}%,name_en.ilike.%${query}%,description.ilike.%${query}%`)
        .order('sort_order', { ascending: true });

    if (error) throw error;
    return data || [];
};

// 获取所有分类
export const getCategories = async (): Promise<Tables['categories'][]> => {
    const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true });

    if (error) throw error;
    return data || [];
};

// 转换为前端Product类型
export const toFrontendProduct = (product: Product) => ({
    id: product.id,
    name: product.name,
    nameEn: product.name_en || '',
    price: product.price,
    originalPrice: product.original_price || undefined,
    image: product.image,
    description: product.description || '',
    poeticDescription: product.poetic_description || undefined,
    category: product.category?.name || '',
    calories: product.calories,
    carbs: product.carbs,
    protein: product.protein,
    fat: product.fat,
    reviewsCount: product.reviews_count,
    rating: product.rating,
    soldOut: product.sold_out,
});
