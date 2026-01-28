import { useState, useEffect, useCallback } from 'react';
import * as productService from '../services/productService';
import type { Product } from '../types';

export const useProducts = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    const fetchProducts = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await productService.getProducts();
            const frontendProducts = data.map(productService.toFrontendProduct);
            setProducts(frontendProducts);
        } catch (err) {
            setError(err as Error);
            console.error('Failed to fetch products:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    const searchProducts = useCallback(async (query: string) => {
        if (!query.trim()) {
            fetchProducts();
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const data = await productService.searchProducts(query);
            const frontendProducts = data.map(productService.toFrontendProduct);
            setProducts(frontendProducts);
        } catch (err) {
            setError(err as Error);
        } finally {
            setLoading(false);
        }
    }, [fetchProducts]);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    return {
        products,
        loading,
        error,
        refetch: fetchProducts,
        searchProducts,
    };
};

export const useCategories = () => {
    const [categories, setCategories] = useState<Array<{ id: string; name: string; icon: string }>>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const data = await productService.getCategories();
                setCategories(data.map(c => ({
                    id: c.id,
                    name: c.name,
                    icon: c.icon,
                })));
            } catch (err) {
                console.error('Failed to fetch categories:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchCategories();
    }, []);

    return { categories, loading };
};

export default useProducts;
