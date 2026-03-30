import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { NotificationService } from '../lib/services';
import { supabase } from '../lib/supabase';

export function useNotifications() {
    const { user } = useAuth();
    const [unreadCount, setUnreadCount] = useState(0);
    const [unreadMessageCount, setUnreadMessageCount] = useState(0);

    useEffect(() => {
        // Only count unreadCount for tab title because unreadCount already includes unreadMessageCount
        const totalUnread = unreadCount;
        const originalTitle = 'Workigom';
        if (totalUnread > 0) {
            document.title = `(${totalUnread}) ${originalTitle}`;
        } else {
            document.title = originalTitle;
        }
        
        return () => {
            document.title = originalTitle;
        };
    }, [unreadCount, unreadMessageCount]);

    useEffect(() => {
        if (!user) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setUnreadCount(0);
            return;
        }

        const fetchCount = async () => {
            try {
                const count = await NotificationService.getUnreadCount(user.id);
                setUnreadCount(count);

                const messageCount = await NotificationService.getUnreadMessageCount(user.id);
                setUnreadMessageCount(messageCount);
            } catch (err) {
                console.error("Error fetching notification count:", err);
            }
        };

        fetchCount();

        // Listen for notification changes for this user
        const notifChannel = supabase
            .channel(`user-notifications-${user.id}`)
            .on('postgres_changes', { 
                event: '*', 
                schema: 'public', 
                table: 'notifications', 
                filter: `user_id=eq.${user.id}` 
            }, () => {
                fetchCount();
            })
            .subscribe();

        // Listen for message changes (new messages, read status updates, deletions)
        const msgChannel = supabase
            .channel(`user-messages-web-${user.id}`)
            .on('postgres_changes', { 
                event: '*', 
                schema: 'public', 
                table: 'messages', 
                filter: `receiver_id=eq.${user.id}` 
            }, () => {
                fetchCount();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(notifChannel);
            supabase.removeChannel(msgChannel);
        };
    }, [user]);

    return { unreadCount, setUnreadCount, unreadMessageCount, setUnreadMessageCount };
}
