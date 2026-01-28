import { useState, useEffect, useCallback } from 'react';
import * as addressService from '../services/addressService';
import { useAuth } from './useAuth';
import type { Tables } from '../services/supabase';

export type Address = Tables['addresses'];

export const useAddresses = () => {
    const { user } = useAuth();
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const fetchAddresses = useCallback(async () => {
        if (!user) {
            setAddresses([]);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const data = await addressService.getAddresses(user.id);
            setAddresses(data);
        } catch (err) {
            setError(err as Error);
            console.error('Failed to fetch addresses:', err);
        } finally {
            setLoading(false);
        }
    }, [user]);

    const addAddress = useCallback(async (address: Omit<Address, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
        if (!user) throw new Error('User not authenticated');
        const newAddress = await addressService.addAddress({
            ...address,
            user_id: user.id,
        });
        setAddresses(prev => [newAddress, ...prev]);
        return newAddress;
    }, [user]);

    const updateAddress = useCallback(async (id: string, updates: Partial<Omit<Address, 'id' | 'user_id' | 'created_at'>>) => {
        const updated = await addressService.updateAddress(id, updates);
        setAddresses(prev => prev.map(a => a.id === id ? updated : a));
        return updated;
    }, []);

    const deleteAddress = useCallback(async (id: string) => {
        await addressService.deleteAddress(id);
        setAddresses(prev => prev.filter(a => a.id !== id));
    }, []);

    const setDefault = useCallback(async (id: string) => {
        if (!user) return;
        await addressService.setDefaultAddress(id, user.id);
        setAddresses(prev => prev.map(a => ({
            ...a,
            is_default: a.id === id,
        })));
    }, [user]);

    const getDefaultAddress = useCallback(() => {
        return addresses.find(a => a.is_default) || addresses[0] || null;
    }, [addresses]);

    useEffect(() => {
        fetchAddresses();
    }, [fetchAddresses]);

    return {
        addresses,
        loading,
        error,
        refetch: fetchAddresses,
        addAddress,
        updateAddress,
        deleteAddress,
        setDefault,
        getDefaultAddress,
    };
};

export default useAddresses;
