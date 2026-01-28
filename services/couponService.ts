import { supabase, Tables } from './supabase';

export type Coupon = Tables['coupons'];
export type UserCoupon = Tables['user_coupons'] & {
    coupon?: Coupon;
};

// 获取所有可用优惠券
export const getAvailableCoupons = async (): Promise<Coupon[]> => {
    const now = new Date().toISOString();

    const { data, error } = await supabase
        .from('coupons')
        .select('*')
        .lte('valid_from', now)
        .or(`valid_until.is.null,valid_until.gte.${now}`)
        .order('discount_value', { ascending: false });

    if (error) throw error;
    return data || [];
};

// 获取用户优惠券
export const getUserCoupons = async (userId: string, includeUsed = false): Promise<UserCoupon[]> => {
    let query = supabase
        .from('user_coupons')
        .select('*, coupon:coupons(*)')
        .eq('user_id', userId);

    if (!includeUsed) {
        query = query.eq('is_used', false);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []) as UserCoupon[];
};

// 领取优惠券
export const claimCoupon = async (userId: string, couponId: string): Promise<UserCoupon> => {
    // 检查是否已领取
    const { data: existing } = await supabase
        .from('user_coupons')
        .select('id')
        .eq('user_id', userId)
        .eq('coupon_id', couponId)
        .single();

    if (existing) {
        throw new Error('您已领取过此优惠券');
    }

    // 检查优惠券库存
    const { data: coupon } = await supabase
        .from('coupons')
        .select('usage_limit, used_count')
        .eq('id', couponId)
        .single();

    if (coupon?.usage_limit && coupon.used_count >= coupon.usage_limit) {
        throw new Error('优惠券已领完');
    }

    // 领取
    const { data, error } = await supabase
        .from('user_coupons')
        .insert({
            user_id: userId,
            coupon_id: couponId,
        })
        .select('*, coupon:coupons(*)')
        .single();

    if (error) throw error;

    // 更新已领取数量
    await supabase
        .from('coupons')
        .update({ used_count: (coupon?.used_count || 0) + 1 })
        .eq('id', couponId);

    return data as UserCoupon;
};

// 使用优惠券
export const useCoupon = async (userCouponId: string): Promise<void> => {
    const { error } = await supabase
        .from('user_coupons')
        .update({
            is_used: true,
            used_at: new Date().toISOString(),
        })
        .eq('id', userCouponId);

    if (error) throw error;
};

// 计算优惠金额
export const calculateDiscount = (coupon: Coupon, orderAmount: number): number => {
    if (orderAmount < coupon.min_amount) {
        return 0;
    }

    if (coupon.discount_type === 'fixed') {
        return Math.min(coupon.discount_value, orderAmount);
    } else {
        // percentage
        return Math.floor(orderAmount * (coupon.discount_value / 100) * 100) / 100;
    }
};

// 获取订单可用的优惠券
export const getApplicableCoupons = async (
    userId: string,
    orderAmount: number
): Promise<(UserCoupon & { discountAmount: number })[]> => {
    const userCoupons = await getUserCoupons(userId);
    const now = new Date();

    return userCoupons
        .filter(uc => {
            if (!uc.coupon) return false;
            if (uc.coupon.valid_until && new Date(uc.coupon.valid_until) < now) return false;
            return orderAmount >= uc.coupon.min_amount;
        })
        .map(uc => ({
            ...uc,
            discountAmount: calculateDiscount(uc.coupon!, orderAmount),
        }))
        .sort((a, b) => b.discountAmount - a.discountAmount);
};
