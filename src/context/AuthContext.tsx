import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { Profile } from '../types';
import { DBService } from '../lib/services';

type AuthContextType = {
    user: User | null;
    profile: Profile | null;
    session: Session | null;
    isLoading: boolean;
    signOut: () => Promise<void>;
    refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [session, setSession] = useState<Session | null>(null);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const syncProfile = async (user: User) => {
        console.log('Syncing profile for user:', user.id);
        try {
            const name = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Yeni Kullanıcı';
            const avatar = user.user_metadata?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&color=fff`;
            
            const p = await DBService.ensureUserProfile(user.id, name, avatar);
            setProfile(p);
            console.log('Profile sync complete:', !!p);
        } catch (err) {
            console.error('Error syncing profile:', err);
        }
    };

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setUser(session?.user ?? null);
            if (session?.user) {
                syncProfile(session.user).finally(() => setIsLoading(false));
            } else {
                setIsLoading(false);
            }
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            setUser(session?.user ?? null);

            if (session?.user) {
                syncProfile(session.user).finally(() => setIsLoading(false));
            } else {
                setProfile(null);
                setIsLoading(false);
            }
        });

        return () => subscription.unsubscribe();
    }, []);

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
            window.location.href = '/login'; // Force full refresh to clear any in-memory state
        }
    };

    const refreshProfile = async () => {
        if (user) {
            await syncProfile(user);
        }
    };

    return (
        <AuthContext.Provider value={{ user, session, profile, isLoading, signOut, refreshProfile }}>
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
