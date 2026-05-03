import { supabase, isSupabaseConfigured } from './supabase';
import type { Profile, Transaction, SwapListing } from '../types';

const isUUID = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

// Timeout helper to prevent hanging requests
const withTimeout = <T>(promise: PromiseLike<T>, ms: number = 10000): Promise<T> => {
    return Promise.race([
        Promise.resolve(promise),
        new Promise<T>((_, reject) =>
            setTimeout(() => reject(new Error('Request timeout')), ms)
        )
    ]);
};

const generateListingId = (prefix: string) => {
    const randomStr = Math.random().toString(36).substring(2, 6).toUpperCase();
    const timestamp = Date.now().toString().slice(-4);
    return `${prefix}-${randomStr}${timestamp}`;
};

export const DBService = {
    async ensureUserProfile(userId: string, fullName: string, avatarUrl: string | null = null) {
        if (!isSupabaseConfigured()) return null;

        try {
            // 1. Check if profile already exists
            const { data: existing, error: fetchError } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single();

            if (existing) return existing as Profile;

            // If it's a "No rows" error, we proceed to insert. 
            // If it's another error (like timeout), we log and re-throw to trigger retry.
            if (fetchError && fetchError.code !== 'PGRST116') {
                console.error('Error fetching existing profile:', fetchError);
                throw fetchError;
            }

            // 2. Create profile if not found
            const newProfile = {
                id: userId,
                full_name: fullName,
                avatar_url: avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=random&color=fff`,
                rating: 5.0,
                location: 'İSTANBUL',
                referral_code: 'REF' + Math.random().toString(36).substring(2, 8).toUpperCase(),
                wallet_balance: 0,
                total_earnings: 0
            };

            const { data, error: insertError } = await supabase
                .from('profiles')
                .insert(newProfile)
                .select()
                .single();

            if (insertError) {
                // Race condition: another insert happened first, try re-fetching one last time
                if (insertError.code === '23505') {
                    const { data: retryData, error: retryError } = await supabase.from('profiles').select('*').eq('id', userId).single();
                    if (retryData) return retryData as Profile;
                    if (retryError) throw retryError;
                }
                console.error('CRITICAL: Profile insert error:', insertError);
                throw insertError;
            }
            return data as Profile;
        } catch (e) {
            console.error('Profile ensure exception:', e);
            throw e; // Throw so the caller (AuthContext) can handle/retry
        }
    },

    async getProfile(userId: string) {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();

        if (error) throw error;
        return data as Profile;
    },

    async updateProfile(userId: string, updates: Partial<Profile>) {
        const { data, error } = await supabase
            .from('profiles')
            .update(updates)
            .eq('id', userId)
            .select()
            .single();

        if (error) throw error;
        return data as Profile;
    },

    async createTransactionRequest(amount: number, listingTitle: string, mealCards: string[] = [], city?: string, district?: string) {
        // Get the authenticated user directly for RLS compliance
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Oturum açmanız gerekiyor.');

        const authenticatedUserId = user.id;

        // Ensure profile exists before creating transaction (FK requirement)
        const profile = await this.ensureUserProfile(authenticatedUserId, listingTitle);
        if (!profile) {
            throw new Error('Kullanıcı profili oluşturulamadı. Lütfen tekrar deneyin.');
        }

        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + 30);

        const { data, error } = await withTimeout(
            supabase
                .from('transactions')
                .insert({
                    seeker_id: authenticatedUserId,
                    amount,
                    listing_title: listingTitle,
                    status: 'pending',
                    support_percentage: 12,
                    city: city || null,
                    district: district || null,
                    meal_cards: mealCards,
                    expiry_date: expiryDate.toISOString(),
                    listing_id: generateListingId('REQ')
                })
                .select()
                .single(),
            10000
        ) as { data: Transaction; error: Error | null };

        if (error) {
            console.error('Create Transaction Error:', error);
            throw error;
        }
        return data as Transaction;
    },

    async getPendingTransactions() {
        if (!isSupabaseConfigured()) return [];
        try {
            const { data, error } = await withTimeout(
                supabase
                    .from('transactions')
                    .select(`*, profiles!seeker_id(full_name, rating, avatar_url)`)
                    .eq('status', 'waiting-supporter')
                    .order('created_at', { ascending: false }),
                15000
            ) as { data: unknown[]; error: Error | null };

            if (error) throw error;
            return data || [];
        } catch (e) {
            console.error('getPendingTransactions error:', e);
            return [];
        }
    },

    async getCompletedTransactions() {
        if (!isSupabaseConfigured()) return [];
        try {
            const { data } = await withTimeout(
                supabase
                    .from('transactions')
                    .select(`*, profiles!seeker_id(full_name, rating, avatar_url)`)
                    .in('status', ['completed', 'cancelled', 'dismissed'])
                    .order('created_at', { ascending: false }),
                10000
            ) as { data: unknown[] };
            return data || [];
        } catch (e) {
            console.error('getCompletedTransactions error:', e);
            return [];
        }
    },

    async getUserActiveTransaction(userId: string) {
        const { data, error } = await supabase
            .from('transactions')
            .select(`*, seeker:profiles!seeker_id(full_name), supporter:profiles!supporter_id(full_name)`)
            .or(`seeker_id.eq.${userId},supporter_id.eq.${userId}`)
            .in('status', ['waiting-supporter', 'waiting-cash-payment', 'cash-paid', 'qr-uploaded'])
            .order('created_at', { ascending: false })
            .limit(1)
            .single();

        if (error && error.code !== 'PGRST116') throw error; // PGRST116 is no rows returned
        return data || null;
    },

    async getTransactionById(transactionId: string) {
        const { data, error } = await supabase
            .from('transactions')
            .select(`*, seeker:profiles!seeker_id(full_name), supporter:profiles!supporter_id(full_name)`)
            .eq('id', transactionId)
            .maybeSingle();

        if (error) {
            console.error('getTransactionById error:', error);
            throw error;
        }
        return data || null;
    },

    async updateTransactionStatus(transactionId: string, status: Transaction['status'], updates: Partial<Transaction> = {}) {
        const { data, error } = await supabase
            .from('transactions')
            .update({ status, ...updates })
            .eq('id', transactionId)
            .select()
            .single();

        if (error) throw error;
        return data as Transaction;
    },

    async renewTransaction(transactionId: string) {
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + 30);
        
        return this.updateTransactionStatus(transactionId, 'waiting-supporter', {
            created_at: new Date().toISOString(),
            expiry_date: expiryDate.toISOString()
        });
    },

    async acceptTransaction(transactionId: string, supporterId: string, supportPercentage: number) {
        if (!isUUID(transactionId)) return null;

        // Ensure profile exists before accepting (FK requirement)
        const profile = await this.ensureUserProfile(supporterId, 'Kullanıcı');
        if (!profile) throw new Error('Profil oluşturulamadı, işlem gerçekleştirilemiyor.');

        const { data, error } = await withTimeout(
            supabase
                .from('transactions')
                .update({
                    supporter_id: supporterId,
                    status: 'waiting-cash-payment',
                    support_percentage: supportPercentage,
                })
                .eq('id', transactionId)
                .select()
                .single(),
            15000
        ) as { data: Transaction; error: Error | null };

        if (error) {
            console.error('Accept Transaction Error:', error);
            throw error;
        }
        return data as Transaction;
    },

    // Seeker iptal ederse → talep tamamen iptal olur
    async cancelTransactionBySeeker(transactionId: string) {
        const { data, error } = await supabase
            .from('transactions')
            .update({ status: 'cancelled' })
            .eq('id', transactionId)
            .select()
            .single();

        if (error) throw error;
        return data as Transaction;
    },

    // Supporter iptal ederse → talep listeye geri döner, başka supporter aranır
    async cancelTransactionBySupporter(transactionId: string) {
        const { data, error } = await supabase
            .from('transactions')
            .update({
                status: 'waiting-supporter',
                supporter_id: null,
                support_percentage: 12,
            })
            .eq('id', transactionId)
            .select()
            .single();

        if (error) throw error;
        return data as Transaction;
    }
};

export const SwapService = {
    async getListings(statusFilter?: string) {
        let query = supabase
            .from('swap_listings')
            .select(`*, profiles(full_name, rating, avatar_url)`)
            .order('created_at', { ascending: false });

        if (statusFilter) {
            query = query.eq('status', statusFilter);
        }

        const { data, error } = await query;
        if (error) throw error;
        return data;
    },

    async getActiveListings() {
        const { data, error } = await supabase
            .from('swap_listings')
            .select(`*, profiles(full_name, rating, avatar_url)`)
            .in('status', ['active', 'pending'])
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    },

    async getCompletedListings() {
        const { data, error } = await supabase
            .from('swap_listings')
            .select(`*, profiles(full_name, rating, avatar_url)`)
            .eq('status', 'completed')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    },

    async updateListingStatus(listingId: string, status: string) {
        const { data, error } = await supabase
            .from('swap_listings')
            .update({ status })
            .eq('id', listingId)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async createListing(listingData: Omit<SwapListing, 'id' | 'created_at' | 'listing_id' | 'status' | 'expiry_date' | 'location'>) {
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + 30);

        const { data, error } = await supabase
            .from('swap_listings')
            .insert([{ 
                ...listingData, 
                status: 'pending',
                expiry_date: expiryDate.toISOString(),
                listing_id: generateListingId('WRK')
            }])
            .select()
            .single();

        if (error) throw error;
        return data as SwapListing;
    },

    async renewListing(listingId: string) {
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + 30);

        const { data, error } = await supabase
            .from('swap_listings')
            .update({ 
                status: 'active',
                created_at: new Date().toISOString(),
                expiry_date: expiryDate.toISOString()
            })
            .eq('id', listingId)
            .select()
            .single();

        if (error) throw error;
        return data as SwapListing;
    },

    async deleteListing(listingId: string) {
        const { error } = await supabase
            .from('swap_listings')
            .delete()
            .eq('id', listingId);

        if (error) throw error;
    },

    async uploadImage(file: File, bucket: 'images' | 'qr-codes' | 'avatars') {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
        const filePath = `${fileName}`;

        const { error: uploadError } = await supabase.storage
            .from(bucket)
            .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
        return data.publicUrl;
    }
};

export const MessageService = {
    async getThreadMessages(threadId: string) {
        const { data, error } = await supabase
            .from('messages')
            .select(`*, sender:profiles!sender_id(full_name, avatar_url), receiver:profiles!receiver_id(full_name, avatar_url)`)
            .eq('thread_id', threadId)
            .order('created_at', { ascending: true });

        if (error) throw error;
        return data;
    },

    async getUserThreads(userId: string) {
        const { data, error } = await supabase
            .from('threads')
            .select(`
                *,
                buyer:profiles!buyer_id(full_name, avatar_url),
                seller:profiles!seller_id(full_name, avatar_url),
                listing:swap_listings(title, photo_url, required_balance)
            `)
            .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`)
            .order('updated_at', { ascending: false });

        if (error) throw error;
        return data;
    },

    async getThreadDetails(threadId: string) {
         const { data, error } = await supabase
            .from('threads')
            .select(`
                *,
                buyer:profiles!buyer_id(full_name, avatar_url),
                seller:profiles!seller_id(full_name, avatar_url),
                listing:swap_listings(title, photo_url, required_balance)
            `)
            .eq('id', threadId)
            .single();
         if (error) throw error;
         return data;
    },

    async findOrCreateThread(listingId: string | null, buyerId: string, sellerId: string, type: 'market' | 'task' | 'private') {
        let query = supabase.from('threads').select('*').eq('buyer_id', buyerId).eq('seller_id', sellerId).eq('type', type);
        if (listingId) query = query.eq('listing_id', listingId);
        else query = query.is('listing_id', null);

        const { data: found } = await query;
        if (found && found.length > 0) return found[0];

        // Try reverse buyer/seller
        let query2 = supabase.from('threads').select('*').eq('buyer_id', sellerId).eq('seller_id', buyerId).eq('type', type);
        if (listingId) query2 = query2.eq('listing_id', listingId);
        else query2 = query2.is('listing_id', null);

        const { data: found2 } = await query2;
        if (found2 && found2.length > 0) return found2[0];

        // Create new
        const { data: created, error } = await supabase
            .from('threads')
            .insert({
                listing_id: listingId,
                buyer_id: buyerId,
                seller_id: sellerId,
                type,
                last_message: null
            })
            .select()
            .single();

        if (error) throw error;
        return created;
    },

    async sendMessage(threadId: string, senderId: string, receiverId: string, content: string) {
        const { data, error } = await supabase
            .from('messages')
            .insert({
                thread_id: threadId,
                sender_id: senderId,
                receiver_id: receiverId,
                content,
                read: false
            })
            .select()
            .single();

        if (error) throw error;

        // Update thread last_message and updated_at
        await supabase
            .from('threads')
            .update({ last_message: content, updated_at: new Date().toISOString() })
            .eq('id', threadId);

        // Removed redundant new_message notification so it doesn't clutter the bell icon.
        
        return data;
    },

    async markThreadMessagesAsRead(threadId: string, viewerId: string) {
        const { error } = await supabase
            .from('messages')
            .update({ read: true })
            .eq('thread_id', threadId)
            .eq('receiver_id', viewerId)
            .eq('read', false);

        if (error) throw error;

        // Also clear notifications related to these messages
        await NotificationService.markMessageNotificationsAsRead(threadId, viewerId);
    },

    async deleteMessage(messageId: string, senderId: string, threadId: string) {
        const { error } = await supabase
            .from('messages')
            .delete()
            .match({ id: messageId, sender_id: senderId });

        if (error) throw error;

        // Fix: Update the thread's last_message so it doesn't show the deleted message
        const { data: lastMsgs } = await supabase
            .from('messages')
            .select('content')
            .eq('thread_id', threadId)
            .order('created_at', { ascending: false })
            .limit(1);

        const newLastMessage = lastMsgs && lastMsgs.length > 0 ? lastMsgs[0].content : '';
        await supabase.from('threads').update({ last_message: newLastMessage }).eq('id', threadId);
    },

    async deleteThread(threadId: string) {
        const { error } = await supabase
            .from('threads')
            .delete()
            .eq('id', threadId);

        if (error) throw error;
    }
};

export const NotificationService = {
    async getUserNotifications(userId: string) {
        const { data, error } = await supabase
            .from('notifications')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    },

    async getUnreadCount(userId: string) {
        const { count, error } = await supabase
            .from('notifications')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', userId)
            .eq('read', false);

        if (error) throw error;
        return count || 0;
    },

    async getUnreadMessageCount(userId: string) {
        const { count, error } = await supabase
            .from('messages')
            .select('*', { count: 'exact', head: true })
            .eq('receiver_id', userId)
            .eq('read', false);

        if (error) throw error;
        return count || 0;
    },

    async markAsRead(notificationId: string) {
        const { error } = await supabase
            .from('notifications')
            .update({ read: true })
            .eq('id', notificationId);

        if (error) throw error;
    },

    async markAllAsRead(userId: string) {
        const { error } = await supabase
            .from('notifications')
            .update({ read: true })
            .eq('user_id', userId)
            .eq('read', false);

        if (error) throw error;
    },

    async markMessageNotificationsAsRead(threadId: string, userId: string) {
        const { error } = await supabase
            .from('notifications')
            .update({ read: true })
            .eq('user_id', userId)
            .eq('type', 'new_message')
            .like('link', `%${threadId}%`)
            .eq('read', false);

        if (error) throw error;
    },

    async createNotification(userId: string, type: string, title: string, content: string, link: string) {
        const { data, error } = await supabase
            .from('notifications')
            .insert({
                user_id: userId,
                type,
                title,
                content,
                link,
                read: false
            });

        if (error) throw error;
        return data;
    }
};
