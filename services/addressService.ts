import { supabase, Tables } from './supabase';

export type Address = Tables['addresses'];

// 获取用户地址列表
export const getAddresses = async (userId: string): Promise<Address[]> => {
    const { data, error } = await supabase
        .from('addresses')
        .select('*')
        .eq('user_id', userId)
        .order('is_default', { ascending: false })
        .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
};

// 获取默认地址
export const getDefaultAddress = async (userId: string): Promise<Address | null> => {
    const { data, error } = await supabase
        .from('addresses')
        .select('*')
        .eq('user_id', userId)
        .eq('is_default', true)
        .single();

    if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows
    return data;
};

// 添加地址
export const addAddress = async (address: Omit<Address, 'id' | 'created_at' | 'updated_at'>): Promise<Address> => {
    // 如果是默认地址，先取消其他默认
    if (address.is_default) {
        await supabase
            .from('addresses')
            .update({ is_default: false })
            .eq('user_id', address.user_id);
    }

    const { data, error } = await supabase
        .from('addresses')
        .insert(address)
        .select()
        .single();

    if (error) throw error;
    return data;
};

// 更新地址
export const updateAddress = async (
    id: string,
    updates: Partial<Omit<Address, 'id' | 'user_id' | 'created_at'>>
): Promise<Address> => {
    // 如果设为默认，先取消其他默认
    if (updates.is_default) {
        const { data: current } = await supabase
            .from('addresses')
            .select('user_id')
            .eq('id', id)
            .single();

        if (current) {
            await supabase
                .from('addresses')
                .update({ is_default: false })
                .eq('user_id', current.user_id);
        }
    }

    const { data, error } = await supabase
        .from('addresses')
        .update({
            ...updates,
            updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data;
};

// 删除地址
export const deleteAddress = async (id: string): Promise<void> => {
    const { error } = await supabase
        .from('addresses')
        .delete()
        .eq('id', id);

    if (error) throw error;
};

// 设为默认地址
export const setDefaultAddress = async (id: string, userId: string): Promise<void> => {
    // 先取消其他默认
    await supabase
        .from('addresses')
        .update({ is_default: false })
        .eq('user_id', userId);

    // 设置新默认
    const { error } = await supabase
        .from('addresses')
        .update({ is_default: true, updated_at: new Date().toISOString() })
        .eq('id', id);

    if (error) throw error;
};
