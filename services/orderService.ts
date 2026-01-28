import { supabase, Tables } from './supabase';

export type Order = Tables['orders'];
export type OrderItem = Tables['order_items'];
export type OrderLogistics = Tables['order_logistics'];

export interface OrderWithItems extends Order {
    items: OrderItem[];
    logistics?: OrderLogistics[];
}

// 生成订单号
const generateOrderNo = (): string => {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `BM${dateStr}${random}`;
};

// 创建订单
export const createOrder = async (orderData: {
    userId: string;
    items: Array<{
        productId: string;
        productName: string;
        productImage: string;
        price: number;
        quantity: number;
    }>;
    deliveryType: 'delivery' | 'pickup';
    address?: string;
    consignee?: string;
    phone?: string;
    shopName?: string;
    totalAmount: number;
    deliveryFee: number;
    discount: number;
    paymentMethod?: string;
}): Promise<OrderWithItems> => {
    const orderNo = generateOrderNo();

    // 创建订单
    const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
            order_no: orderNo,
            user_id: orderData.userId,
            status: 'payment',
            delivery_type: orderData.deliveryType,
            shop_name: orderData.shopName || 'BakeMoment 焙刻美好 (静安店)',
            address: orderData.address,
            consignee: orderData.consignee,
            phone: orderData.phone,
            total_amount: orderData.totalAmount,
            delivery_fee: orderData.deliveryFee,
            discount: orderData.discount,
            payment_method: orderData.paymentMethod,
        })
        .select()
        .single();

    if (orderError) throw orderError;

    // 创建订单商品
    const orderItems = orderData.items.map(item => ({
        order_id: order.id,
        product_id: item.productId,
        product_name: item.productName,
        product_image: item.productImage,
        price: item.price,
        quantity: item.quantity,
    }));

    const { data: items, error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems)
        .select();

    if (itemsError) throw itemsError;

    // 添加初始物流信息
    await supabase
        .from('order_logistics')
        .insert({
            order_id: order.id,
            description: '订单已创建，等待支付',
        });

    return { ...order, items: items || [] };
};

// 获取用户订单列表
export const getOrders = async (
    userId: string,
    status?: Order['status']
): Promise<OrderWithItems[]> => {
    let query = supabase
        .from('orders')
        .select('*, items:order_items(*)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

    if (status) {
        query = query.eq('status', status);
    }

    const { data, error } = await query;

    if (error) throw error;
    return (data || []) as OrderWithItems[];
};

// 获取订单详情
export const getOrderById = async (orderId: string): Promise<OrderWithItems | null> => {
    const { data, error } = await supabase
        .from('orders')
        .select('*, items:order_items(*), logistics:order_logistics(*)')
        .eq('id', orderId)
        .single();

    if (error) throw error;
    return data as OrderWithItems;
};

// 更新订单状态
export const updateOrderStatus = async (
    orderId: string,
    status: Order['status'],
    logisticsDesc?: string
): Promise<Order> => {
    const updates: Partial<Order> = {
        status,
        updated_at: new Date().toISOString(),
    };

    if (status === 'processing' || status === 'completed') {
        updates.paid_at = new Date().toISOString();
    }

    if (status === 'pickup') {
        // 生成取货码
        const pickupCode = `${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}`;
        (updates as any).pickup_code = pickupCode;
    }

    const { data, error } = await supabase
        .from('orders')
        .update(updates)
        .eq('id', orderId)
        .select()
        .single();

    if (error) throw error;

    // 添加物流记录
    if (logisticsDesc) {
        await supabase
            .from('order_logistics')
            .insert({
                order_id: orderId,
                description: logisticsDesc,
                is_completed: status === 'completed',
            });
    }

    return data;
};

// 模拟支付 (实际项目中需要对接支付网关)
export const simulatePayment = async (orderId: string): Promise<Order> => {
    return updateOrderStatus(orderId, 'processing', '支付成功，订单已下达');
};

// 获取物流信息
export const getOrderLogistics = async (orderId: string): Promise<OrderLogistics[]> => {
    const { data, error } = await supabase
        .from('order_logistics')
        .select('*')
        .eq('order_id', orderId)
        .order('logged_at', { ascending: false });

    if (error) throw error;
    return data || [];
};
