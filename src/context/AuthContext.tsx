import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { Profile } from '../types';
import { DBService } from '../lib/services';

type AuthContextType = {
    user: User | null;
    profile: Profile | null;
    session: Session | null;
    isLoading: boolean;
    authError: string | null;
    signOut: () => Promise<void>;
    refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [session, setSession] = useState<Session | null>(null);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [authError, setAuthError] = useState<string | null>(null);

    const syncProfile = useCallback(async (user: User, retries = 3): Promise<void> => {
        console.log(`Syncing profile for user: ${user.id} (Attempt: ${4 - retries})`);
        try {
            const name = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Yeni Kullanıcı';
            const avatar = user.user_metadata?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&color=fff`;
            
            const p = await DBService.ensureUserProfile(user.id, name, avatar);
            if (!p) throw new Error('Profil verisi boş döndü');
            
            setProfile(p);
            setAuthError(null);
            console.log('Profile sync complete');
        } catch (err) {
            console.error(`Error syncing profile (Retries left: ${retries}):`, err);
            if (retries > 0) {
                await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2s before retry
                return syncProfile(user, retries - 1);
            }
            setAuthError('Profil bilgileriniz yüklenemedi. Lütfen internet bağlantınızı kontrol edip tekrar deneyin.');
        }
    }, []);

    useEffect(() => {
        // Handle initial session
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setUser(session?.user ?? null);
            if (session?.user) {
                syncProfile(session.user).finally(() => setIsLoading(false));
            } else {
                setIsLoading(false);
            }
        });

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            console.log('Auth state change:', event);
            setSession(session);
            setUser(session?.user ?? null);

            if (session?.user) {
                setIsLoading(true); // Set loading while we sync
                syncProfile(session.user).finally(() => setIsLoading(false));
            } else {
                setProfile(null);
                setAuthError(null);
                setIsLoading(false);
            }
        });

        return () => subscription.unsubscribe();
    }, [syncProfile]);

    useEffect(() => {
        // We only trigger setIsLoading if both user and profile are loaded or if user is definitely null in the other effect
    }, [user, profile]);


    const signOut = async () => {
        try {
            await supabase.auth.signOut();
        } finally {
            // Explicitly clear state and local storage
            setUser(null);
            setSession(null);
            setProfile(null);
            localStorage.clear(); // Clear all auth and cached data
            sessionStorage.clear(); // Clear all session data, including chat history
            window.location.href = '/login'; // Force full refresh to clear any in-memory state
        }
    };

    const refreshProfile = async () => {
        if (user) {
            await syncProfile(user);
        }
    };

    return (
        <AuthContext.Provider value={{ user, session, profile, isLoading, authError, signOut, refreshProfile }}>
            {children}
        </AuthContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
