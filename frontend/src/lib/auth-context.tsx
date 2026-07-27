import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { supabase } from './supabase';
import type { UserProfile } from '../types';

interface AuthState {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  loading: boolean;
  signUp: (params: {
    username: string;
    phone: string;
    department: string;
    password: string;
  }) => Promise<{ error?: string }>;
  signIn: (params: { phone: string; password: string }) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadProfile = async (userId: string) => {
    try {
      const { data: profileData } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single();
      setProfile(profileData);

      const { data: roleData } = await supabase
        .from('user_roles')
        .select('is_admin')
        .eq('user_id', userId)
        .single();
      setIsAdmin(roleData?.is_admin ?? false);
    } catch (e) {
      console.error('加载用户信息失败', e);
    }
  };

  const refreshProfile = async () => {
    if (user) {
      await loadProfile(user.id);
    }
  };

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user ?? null);
      if (newSession?.user) {
        setTimeout(() => loadProfile(newSession.user.id), 0);
      } else {
        setProfile(null);
        setIsAdmin(false);
      }
      setLoading(false);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const signUp: AuthState['signUp'] = async ({ username, phone, department, password }) => {
    // 验证用户名
    if (!/^[a-zA-Z0-9_\-一-龥]+$/.test(username)) {
      return { error: '用户名只能包含字母、数字、下划线、连字符或中文' };
    }
    // 验证手机号（数字）
    if (!/^\d{11}$/.test(phone)) {
      return { error: '手机号必须为 11 位数字' };
    }

    const email = `${phone}@yugoo.com`;
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username, phone, department },
      },
    });

    if (error) {
      if (error.message.includes('already')) {
        return { error: '该手机号已注册' };
      }
      return { error: error.message };
    }
    return {};
  };

  const signIn: AuthState['signIn'] = async ({ phone, password }) => {
    const email = `${phone}@yugoo.com`;
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      return { error: '手机号或密码错误' };
    }
    return {};
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
    setIsAdmin(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        isAdmin,
        loading,
        signUp,
        signIn,
        signOut,
        refreshProfile,
      }}
     data-node-id="b5cc6b22-8739-11f1-ab84-c2e530dc194e">
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
