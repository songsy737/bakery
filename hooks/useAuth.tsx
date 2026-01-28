import { useState, useEffect, useCallback, createContext, useContext, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../services/supabase';
import * as authService from '../services/authService';
import type { Tables } from '../services/supabase';

interface AuthContextType {
    user: User | null;
    profile: Tables['user_profiles'] | null;
    session: Session | null;
    loading: boolean;
    signIn: (email: string, password: string) => Promise<void>;
    signUp: (email: string, password: string, name?: string) => Promise<void>;
    signOut: () => Promise<void>;
    refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [profile, setProfile] = useState<Tables['user_profiles'] | null>(null);
    const [session, setSession] = useState<Session | null>(null);
    const [loading, setLoading] = useState(true);

    const refreshProfile = useCallback(async () => {
        if (!user) {
            setProfile(null);
            return;
        }
        try {
            const profileData = await authService.getUserProfile(user.id);
            setProfile(profileData);
        } catch (error) {
            console.error('Failed to fetch profile:', error);
        }
    }, [user]);

    useEffect(() => {
        // 获取初始会话
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setUser(session?.user ?? null);
            setLoading(false);
        });

        // 监听认证状态变化
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            setUser(session?.user ?? null);
            setLoading(false);
        });

        return () => subscription.unsubscribe();
    }, []);

    // 当用户变化时获取profile
    useEffect(() => {
        if (user) {
            refreshProfile();
        } else {
            setProfile(null);
        }
    }, [user, refreshProfile]);

    const signIn = async (email: string, password: string) => {
        setLoading(true);
        try {
            await authService.signInWithEmail(email, password);
        } finally {
            setLoading(false);
        }
    };

    const signUp = async (email: string, password: string, name?: string) => {
        setLoading(true);
        try {
            await authService.signUpWithEmail(email, password, name);
        } finally {
            setLoading(false);
        }
    };

    const signOut = async () => {
        setLoading(true);
        try {
            await authService.signOut();
            setUser(null);
            setProfile(null);
            setSession(null);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthContext.Provider value={{
            user,
            profile,
            session,
            loading,
            signIn,
            signUp,
            signOut,
            refreshProfile,
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export default useAuth;
