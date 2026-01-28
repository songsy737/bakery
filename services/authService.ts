import { supabase } from './supabase';
import type { User, Session } from '@supabase/supabase-js';

export interface AuthState {
    user: User | null;
    session: Session | null;
    loading: boolean;
}

// 邮箱注册
export const signUpWithEmail = async (email: string, password: string, name?: string) => {
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                name: name || '烘焙爱好者',
            },
        },
    });

    if (error) throw error;
    return data;
};

// 邮箱登录
export const signInWithEmail = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error) throw error;
    return data;
};

// 手机号登录 (发送OTP)
export const signInWithPhone = async (phone: string) => {
    const { data, error } = await supabase.auth.signInWithOtp({
        phone,
    });

    if (error) throw error;
    return data;
};

// 验证手机OTP
export const verifyPhoneOtp = async (phone: string, token: string) => {
    const { data, error } = await supabase.auth.verifyOtp({
        phone,
        token,
        type: 'sms',
    });

    if (error) throw error;
    return data;
};

// 退出登录
export const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
};

// 获取当前会话
export const getSession = async () => {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error) throw error;
    return session;
};

// 获取当前用户
export const getCurrentUser = async () => {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) throw error;
    return user;
};

// 监听认证状态变化
export const onAuthStateChange = (callback: (event: string, session: Session | null) => void) => {
    return supabase.auth.onAuthStateChange(callback);
};

// 更新用户资料
export const updateUserProfile = async (userId: string, updates: {
    name?: string;
    phone?: string;
    avatar?: string;
}) => {
    const { data, error } = await supabase
        .from('user_profiles')
        .update({
            ...updates,
            updated_at: new Date().toISOString(),
        })
        .eq('id', userId)
        .select()
        .single();

    if (error) throw error;
    return data;
};

// 获取用户资料
export const getUserProfile = async (userId: string) => {
    const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single();

    if (error) throw error;
    return data;
};
