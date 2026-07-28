import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/integration/supabase/client';

export type Role = 'farmer' | 'restaurant' | 'admin';

interface Profile {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  business_name: string | null;
  location: string | null;
  created_at: string;
}

interface AuthCtx {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  role: Role | null;
  loading: boolean;
  signUp: (args: { email: string; password: string; name: string; phone: string; businessName: string; location: string; role: Role; }) => Promise<{ error: Error | null; needsEmailConfirmation?: boolean }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | undefined>(undefined);

function isRole(value: unknown): value is Role {
  return value === 'farmer' || value === 'restaurant' || value === 'admin';
}

function roleFromMetadata(authUser: User | null | undefined): Role {
  const metadataRole = authUser?.user_metadata?.role;
  return isRole(metadataRole) ? metadataRole : 'restaurant';
}

function profileFromUser(authUser: User, role: Role): Omit<Profile, 'created_at'> {
  return {
    id: authUser.id,
    name: (authUser.user_metadata?.name as string | undefined) ?? authUser.email ?? 'AeroHarvest User',
    email: authUser.email ?? '',
    phone: (authUser.user_metadata?.phone as string | undefined) ?? null,
    role,
    business_name: (authUser.user_metadata?.business_name as string | undefined) ?? null,
    location: (authUser.user_metadata?.location as string | undefined) ?? null,
  };
}

function normalizeProfile(row: unknown): Profile | null {
  if (!row || typeof row !== 'object') return null;
  const profile = row as Record<string, unknown>;
  const profileRole = isRole(profile.role) ? profile.role : null;
  if (!profile.id || !profile.email || !profileRole) return null;

  return {
    id: String(profile.id),
    name: String(profile.name ?? profile.email),
    email: String(profile.email),
    phone: profile.phone == null ? null : String(profile.phone),
    role: profileRole,
    business_name: profile.business_name == null ? null : String(profile.business_name),
    location: profile.location == null ? null : String(profile.location),
    created_at: String(profile.created_at ?? new Date().toISOString()),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);

  const setProfileState = useCallback((nextProfile: Profile | null) => {
    setProfile(nextProfile);
    setRole(nextProfile?.role ?? null);
  }, []);

  const createMissingProfile = useCallback(async (authUser: User) => {
    const fallbackRole = roleFromMetadata(authUser);
    const fallbackProfile = profileFromUser(authUser, fallbackRole);
    const { data, error } = await supabase
      .from('profiles')
      .insert(fallbackProfile)
      .select('*')
      .single();

    if (error) throw error;
    return normalizeProfile(data);
  }, []);

  const loadProfile = useCallback(async (authUser: User) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (error) throw error;

    const existingProfile = normalizeProfile(data);
    if (existingProfile) {
      setProfileState(existingProfile);
      return existingProfile;
    }

    const createdProfile = await createMissingProfile(authUser);
    setProfileState(createdProfile);
    return createdProfile;
  }, [createMissingProfile, setProfileState]);

  useEffect(() => {
    let mounted = true;

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);

      if (nextSession?.user) {
        setTimeout(() => {
          loadProfile(nextSession.user).catch((error) => {
            console.error('[auth] Failed to load profile', error);
            setProfileState(null);
          });
        }, 0);
      } else {
        setProfileState(null);
      }
    });

    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      if (!mounted) return;
      setSession(initialSession);
      setUser(initialSession?.user ?? null);

      if (initialSession?.user) {
        loadProfile(initialSession.user)
          .catch((error) => {
            console.error('[auth] Failed to load profile', error);
            setProfileState(null);
          })
          .finally(() => {
            if (mounted) setLoading(false);
          });
      } else {
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [loadProfile, setProfileState]);

  const signUp: AuthCtx['signUp'] = async ({ email, password, name, phone, businessName, location, role }) => {
    const redirectUrl = `${window.location.origin}/dashboard`;
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: { name, phone, business_name: businessName, location, role },
      },
    });

    if (error) return { error };

    if (data.user && data.session) {
      const profilePayload = {
        id: data.user.id,
        name,
        email,
        phone,
        role,
        business_name: businessName,
        location,
      };

      const { data: insertedProfile, error: profileError } = await supabase
        .from('profiles')
        .upsert(profilePayload, { onConflict: 'id' })
        .select('*')
        .single();

      if (profileError) return { error: profileError };

      setSession(data.session);
      setUser(data.user);
      setProfileState(normalizeProfile(insertedProfile));
    }

    return { error: null, needsEmailConfirmation: !data.session };
  };

  const signIn: AuthCtx['signIn'] = async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setProfileState(null);
  };

  const refresh = async () => {
    if (user) await loadProfile(user);
  };

  return (
    <Ctx.Provider value={{ user, session, profile, role, loading, signUp, signIn, signOut, refresh }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
