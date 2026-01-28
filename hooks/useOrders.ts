import { useState, useEffect, useCallback } from 'react';
import * as orderService from '../services/orderService';
import { useAuth } from './useAuth';
import type { OrderWithItems, Order } from '../services/orderService';
import type { CartItem } from '../types';

export const useOrders = (statusFilter?: Order['status']) => {
    const { user } = useAuth();
    const [orders, setOrders] = useState<OrderWithItems[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const fetchOrders = useCallback(async () => {
        if (!user) {
            setOrders([]);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const data = await orderService.getOrders(user.id, statusFilter);
            setOrders(data);
        } catch (err) {
            setError(err as Error);
            console.error('Failed to fetch orders:', err);
        } finally {
            setLoading(false);
        }
    }, [user, statusFilter]);

    const createOrder = useCallback(async (params: {
        cart: CartItem[];
        deliveryType: 'delivery' | 'pickup';
        address?: string;
        consignee?: string;
        phone?: string;
        totalAmount: number;
        deliveryFee: number;
        discount: number;
        paymentMethod?: string;
    }) => {
        if (!user) throw new Error('User not authenticated');

        const order = await orderService.createOrder({
            userId: user.id,
            items: params.cart.map(item => ({
                productId: item.id,
                productName: item.name,
                productImage: item.image,
                price: item.price,
                quantity: item.quantity,
            })),
            deliveryType: params.deliveryType,
            address: params.address,
            consignee: params.consignee,
            phone: params.phone,
            totalAmount: params.totalAmount,
            deliveryFee: params.deliveryFee,
            discount: params.discount,
            paymentMethod: params.paymentMethod,
        });

        setOrders(prev => [order, ...prev]);
        return order;
    }, [user]);

    const payOrder = useCallback(async (orderId: string) => {
        const updated = await orderService.simulatePayment(orderId);
        setOrders(prev => prev.map(o =>
            o.id === orderId ? { ...o, ...updated } : o
        ));
        return updated;
    }, []);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    return {
        orders,
        loading,
        error,
        refetch: fetchOrders,
        createOrder,
        payOrder,
    };
};

export const useOrderDetail = (orderId: string | null) => {
    const [order, setOrder] = useState<OrderWithItems | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        if (!orderId) {
            setOrder(null);
            return;
        }

        const fetchOrder = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await orderService.getOrderById(orderId);
                setOrder(data);
            } catch (err) {
                setError(err as Error);
            } finally {
                setLoading(false);
            }
        };

        fetchOrder();
    }, [orderId]);

    return { order, loading, error };
};

export default useOrders;
