import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import type { Profile, UserRole } from '@/types';

interface AuthState {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, fullName: string, role: UserRole) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (updates: Partial<Pick<Profile, 'full_name' | 'avatar_url' | 'role'>>) => Promise<void>;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

function inferRole(user: User): UserRole {
  const metaRole = user.user_metadata?.role ?? user.app_metadata?.role;
  if (metaRole === 'owner' || metaRole === 'customer') return metaRole;

  const email = user.email?.toLowerCase();
  if (email === 'owner1@chuckwagon.demo' || email === 'owner1@chuckwagon.app') {
    return 'owner';
  }

  return 'customer';
}

function buildFallbackProfile(user: User): Profile {
  const timestamp = user.updated_at || user.created_at || new Date().toISOString();
  return {
    id: user.id,
    full_name: (user.user_metadata?.full_name as string | undefined) ?? user.email ?? 'ChuckWagon Member',
    avatar_url: (user.user_metadata?.avatar_url as string | undefined) ?? null,
    role: inferRole(user),
    created_at: user.created_at || timestamp,
    updated_at: timestamp,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadProfile(authUser: User) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();
    if (data) {
      setProfile(data as Profile);
      return;
    }

    setProfile(buildFallbackProfile(authUser));
  }

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data: { session: s } }) => {
      if (!mounted) return;
      setSession(s);
      setUser(s?.user ?? null);
      if (s?.user) {
        loadProfile(s.user).finally(() => mounted && setLoading(false));
      } else {
        setLoading(false);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      setUser(s?.user ?? null);
      if (s?.user) {
        (async () => {
          await loadProfile(s.user);
          setLoading(false);
        })();
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message ?? null };
  };

  const signUp = async (email: string, password: string, fullName: string, role: UserRole) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, role } },
    });
    if (error) return { error: error.message };
    // If signup returns a session immediately (email confirmation off), set role on profile
    if (data.user) {
      await supabase.from('profiles').update({ role }).eq('id', data.user.id);
    }
    return { error: null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setUser(null);
    setSession(null);
  };

  const refreshProfile = async () => {
    if (user) await loadProfile(user);
  };

  const updateProfile = async (updates: Partial<Pick<Profile, 'full_name' | 'avatar_url' | 'role'>>) => {
    if (!user) return;
    const { data } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select('*')
      .maybeSingle();
    if (data) {
      setProfile(data as Profile);
      return;
    }

    setProfile((current) => ({
      ...(current ?? buildFallbackProfile(user)),
      ...updates,
    }));
  };

  return (
    <AuthContext.Provider
      value={{ user, session, profile, loading, signIn, signUp, signOut, refreshProfile, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
