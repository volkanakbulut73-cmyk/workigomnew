import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { NotificationService } from '../lib/services';
import { supabase } from '../lib/supabase';
import { useLocation } from 'react-router-dom';

export function useNotifications() {
    const { user } = useAuth();
    const [unreadCount, setUnreadCount] = useState(0);
    const [unreadMessageCount, setUnreadMessageCount] = useState(0);
    const location = useLocation();
    const pathRef = useRef(location.pathname);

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

        // Listen for all notification changes for this user
        const channel = supabase
            .channel(`user-notifications-${user.id}`)
            .on('postgres_changes', { 
                event: '*', 
                schema: 'public', 
                table: 'notifications', 
                filter: `user_id=eq.${user.id}` 
            }, (payload) => {
                fetchCount();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [user]);

    return { unreadCount, setUnreadCount, unreadMessageCount, setUnreadMessageCount };
}
