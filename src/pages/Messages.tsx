import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { MessageService } from '../lib/services';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { MessageSquare, ArrowLeft, Send, ChevronRight, Trash2, Bell, ShieldCheck, AlertTriangle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Message, MessageThread } from '../types';

interface SystemNotification {
    id: string;
    title: string;
    content: string;
    type: string;
    read: boolean;
    created_at: string;
}

const MessagesPage = () => {
    const { user, profile } = useAuth();
    const { thread_id } = useParams<{ thread_id: string }>();
    const navigate = useNavigate();

    const [threads, setThreads] = useState<MessageThread[]>([]);
    const [messages, setMessages] = useState<Message[]>([]);
    const [loadingThreads, setLoadingThreads] = useState(true);
    const [loadingChat, setLoadingChat] = useState(false);
    const [newMessage, setNewMessage] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Admin system notifications
    const [systemNotifs, setSystemNotifs] = useState<SystemNotification[]>([]);
    const [showSystemNotifs, setShowSystemNotifs] = useState(true);

    const activeThread = threads.find(t => t.id === thread_id);

    // Fetch system notifications
    const fetchSystemNotifications = async () => {
        if (!user) return;
        try {
            const { data, error } = await supabase
                .from('notifications')
                .select('id, title, content, type, read, created_at')
                .eq('user_id', user.id)
                .in('type', ['system', 'transaction'])
                .order('created_at', { ascending: false })
                .limit(20);

            if (!error && data) {
                setSystemNotifs(data);
                // Mark unread as read
                const unreadIds = data.filter(n => !n.read).map(n => n.id);
                if (unreadIds.length > 0) {
                    await supabase
                        .from('notifications')
                        .update({ read: true })
                        .in('id', unreadIds);
                }
            }
        } catch (err) {
            console.error('System notifs error:', err);
        }
    };

    // Delete a system notification
    const deleteSystemNotif = async (id: string) => {
        // Optimistic UI
        setSystemNotifs(prev => prev.filter(n => n.id !== id));
        try {
            const { error } = await supabase
                .from('notifications')
                .delete()
                .eq('id', id)
                .eq('user_id', user?.id);

            if (error) {
                console.error('Delete notif RLS error:', error);
                fetchSystemNotifications();
            }
        } catch (err) {
            console.error('Delete notif error:', err);
            fetchSystemNotifications();
        }
    };

    // Fetch Threads
    useEffect(() => {
        const fetchThreads = async () => {
            if (!user) return;
            try {
                const data = await MessageService.getUserThreads(user.id);
                setThreads(data as MessageThread[]);
            } catch (err) {
                console.error("Error fetching threads:", err);
            } finally {
                setLoadingThreads(false);
            }
        };

        fetchThreads();
        fetchSystemNotifications();

        // Optional: Poll or Real-time for thread updates
        const interval = setInterval(fetchThreads, 10000);
        return () => clearInterval(interval);
    }, [user]);

    // Fetch Messages for Active Thread
    useEffect(() => {
        if (!thread_id || !user) {
            setMessages([]);
            return;
        }

        const fetchMessages = async () => {
            setLoadingChat(true);
            try {
                const data = await MessageService.getThreadMessages(thread_id);
                setMessages(data as Message[]);
                await MessageService.markThreadMessagesAsRead(thread_id, user.id);
            } catch (err) {
                const error = err as { code?: string };
                if (error.code !== '42P01') console.error("Error fetching messages:", error);
            } finally {
                setLoadingChat(false);
            }
        };

        fetchMessages();

        const subscription = supabase
            .channel(`messages-${thread_id}`)
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `thread_id=eq.${thread_id}` }, async (payload) => {
                const newMessage = payload.new as Message;
                
                // Only add if not from current user (to avoid duplicates with optimistic UI)
                if (newMessage.sender_id !== user.id) {
                    setMessages((prev) => [...prev, newMessage]);
                    // Mark as read immediately if we are viewing this thread
                    await MessageService.markThreadMessagesAsRead(thread_id, user.id);
                }
            })
            .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'messages', filter: `thread_id=eq.${thread_id}` }, (payload) => {
                const oldMessage = payload.old;
                setMessages((prev) => prev.filter(m => m.id !== oldMessage.id));
            })
            .subscribe();

        return () => {
            supabase.removeChannel(subscription);
        };
    }, [thread_id, user]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'auto' });
    }, [messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !user || !activeThread || !thread_id) return;

        const content = newMessage.trim();
        setNewMessage('');
        const receiverId = activeThread.buyer_id === user.id ? activeThread.seller_id : activeThread.buyer_id;
        const tempId = Date.now().toString();

        try {
            const tempMessage = {
                id: tempId,
                thread_id: thread_id,
                sender_id: user.id,
                receiver_id: receiverId,
                content: content,
                read: false,
                created_at: new Date().toISOString(),
                sender: {
                    full_name: profile?.full_name || 'Ben',
                    avatar_url: profile?.avatar_url || ''
                }
            };
            setMessages(prev => [...prev, tempMessage as Message]);

            const realMessage = await MessageService.sendMessage(thread_id, user.id, receiverId, content);
            
            // Replace temporary message with the real one to fix deletion ID issues
            if (realMessage) {
                setMessages(prev => prev.map(m => m.id === tempId ? { ...realMessage, sender: tempMessage.sender } as Message : m));
            }
        } catch (err) {
            console.error('Error sending message:', err);
            // Optionally remove temp message on error
            setMessages(prev => prev.filter(m => m.id !== tempId));
        }
    };

    const handleDeleteMessage = async (msgId: string) => {
        if (!user) return;
        if (!window.confirm("Bu mesaji silmek istediginize emin misiniz?")) return;
        
        try {
            // Optimistic delete
            setMessages(prev => prev.filter(m => m.id !== msgId));
            await MessageService.deleteMessage(msgId, user.id, thread_id!);
        } catch (err) {
            console.error('Error deleting message:', err);
            // Re-fetch on error to sync state
            const data = await MessageService.getThreadMessages(thread_id!);
            setMessages(data as Message[]);
        }
    };

    const handleDeleteThread = async (tId: string) => {
        if (!window.confirm("Bu sohbeti silmek istediginize emin misiniz? (Gecmis tamamen silinecek)")) return;
        try {
            setThreads(prev => prev.filter(t => t.id !== tId));
            if (tId === thread_id) navigate('/app/messages');
            await MessageService.deleteThread(tId);
        } catch (err) {
            console.error('Error deleting thread:', err);
            if (user) {
                const data = await MessageService.getUserThreads(user.id);
                setThreads(data as MessageThread[]);
            }
        }
    };

    const getOtherParty = (thread?: MessageThread) => {
        if (!user || !thread) return null;
        return thread.buyer_id === user.id ? thread.seller : thread.buyer;
    };

    const formatTime = (isoString?: string | null) => {
        if (!isoString) return '';
        const d = new Date(isoString);
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };


    const isMobileView = window.innerWidth < 1024;
    const showList = !isMobileView || !thread_id;
    const showChat = !isMobileView || !!thread_id;

    return (
        <div className="w-full flex gap-4 xl:gap-6 animate-in fade-in duration-500 pb-10 h-[calc(100vh-100px)]">
            {/* Left Panel: Thread List */}
            {showList && (
                <div className="w-full lg:w-[350px] xl:w-[400px] flex flex-col bg-[#16172d] border border-white/5 rounded-3xl overflow-hidden shadow-[0_0_20px_rgba(77,124,255,0.2)] shrink-0">
                    <div className="p-5 border-b border-white/5 flex flex-col gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl flex items-center justify-center text-indigo-400 shadow-sm">
                                <MessageSquare size={20} />
                            </div>
                            <div>
                                <h1 className="text-xl font-black text-white tracking-wide">Mesajlarim</h1>
                            </div>
                        </div>
                        <div className="relative">
                            <input type="text" placeholder="Sohbetlerde ara..." className="w-full bg-white/5 backdrop-blur-md border border-white/10 rounded-xl py-2.5 px-4 text-sm text-white placeholder:text-slate-500 focus:border-[#39ff14]/50 focus:outline-none transition-colors" />
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto no-scrollbar p-2">

                        {/* System Notifications Section */}
                        {systemNotifs.length > 0 && (
                            <div className="mb-2">
                                <button
                                    onClick={() => setShowSystemNotifs(!showSystemNotifs)}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-[10px] font-bold text-[#39ff14]/80 uppercase tracking-widest hover:bg-[#39ff14]/5 transition-colors rounded-xl"
                                >
                                    <Bell size={12} className="text-[#39ff14]" />
                                    <span className="flex-1 text-left">Sistem Mesajlari ({systemNotifs.length})</span>
                                    <span className="text-[10px] text-slate-500">{showSystemNotifs ? '▲' : '▼'}</span>
                                </button>
                                {showSystemNotifs && (
                                    <div className="space-y-1 mt-1">
                                        {systemNotifs.map(n => (
                                            <div
                                                key={n.id}
                                                className={`flex items-start gap-3 p-3 rounded-2xl transition-all border group ${
                                                    !n.read
                                                        ? 'bg-[#39ff14]/[0.03] border-[#39ff14]/10'
                                                        : 'border-transparent hover:bg-white/5'
                                                }`}
                                            >
                                                <div className="w-10 h-10 rounded-full bg-white/5 backdrop-blur-md border border-white/10 flex items-center justify-center shrink-0">
                                                    {n.type === 'transaction'
                                                        ? <AlertTriangle size={16} className="text-yellow-400" />
                                                        : <ShieldCheck size={16} className="text-[#39ff14]" />
                                                    }
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex justify-between items-center mb-0.5">
                                                        <h3 className="text-xs font-bold text-white truncate">{n.title}</h3>
                                                        <div className="flex items-center gap-1 shrink-0 ml-2">
                                                            <span className="text-[9px] text-slate-500">{formatTime(n.created_at)}</span>
                                                            <button
                                                                onClick={() => deleteSystemNotif(n.id)}
                                                                className="p-1 bg-red-500/10 text-red-500 rounded-md opacity-0 group-hover:opacity-100 hover:bg-red-500/20 transition-all"
                                                                title="Sil"
                                                            >
                                                                <Trash2 size={12} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{n.content}</p>
                                                    <span className={`inline-block mt-1 text-[8px] font-bold uppercase px-1.5 py-0.5 rounded border ${
                                                        n.type === 'transaction'
                                                            ? 'border-yellow-500/20 text-yellow-400 bg-yellow-500/5'
                                                            : 'border-[#39ff14]/20 text-[#39ff14] bg-[#39ff14]/5'
                                                    }`}>
                                                        {n.type === 'transaction' ? 'ISLEM' : 'SISTEM'}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Threads */}
                        {loadingThreads ? (
                            <div className="flex justify-center p-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400"></div></div>
                        ) : threads.length === 0 && systemNotifs.length === 0 ? (
                            <div className="p-10 text-center text-slate-500 text-sm font-medium">Sohbetiniz bulunmuyor.</div>
                        ) : (
                            threads.map((thread) => {
                                const other = getOtherParty(thread);
                                const isActive = thread.id === thread_id;
                                const avatar = other?.avatar_url || `https://ui-avatars.com/api/?name=${other?.full_name?.replace(' ', '+') || 'A'}&background=random`;

                                return (
                                    <div key={thread.id} className="relative group mb-1">
                                        <Link
                                            to={`/app/messages/${thread.id}`}
                                            className={`flex items-start gap-3 p-3 rounded-2xl transition-all ${isActive ? 'bg-white/5 backdrop-blur-md border border-white/10 shadow-[0_0_15px_rgba(57,255,20,0.05)]' : 'hover:bg-white/5 border border-transparent'}`}
                                        >
                                            <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 border border-white/10 relative">
                                                <img src={avatar} className="w-full h-full object-cover" alt="" />
                                                {thread.listing?.photo_url && (
                                                    <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-lg border border-[#0a0b1e] overflow-hidden shadow-[0_0_15px_rgba(77,124,255,0.15)]">
                                                        <img src={thread.listing.photo_url.split(',')[0]} className="w-full h-full object-cover" alt="" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0 flex flex-col justify-center h-12 pr-6">
                                                <div className="flex justify-between items-center mb-0.5">
                                                    <h3 className="text-white font-bold text-sm truncate">{other?.full_name || 'Kullanici'}</h3>
                                                    <span className="text-[10px] text-slate-500">{formatTime(thread.updated_at)}</span>
                                                </div>
                                                <p className="text-xs text-slate-400 truncate flex items-center gap-1.5">
                                                    <span className="truncate text-slate-500 font-medium">{thread.last_message || 'Ilan sorusu...'}</span>
                                                </p>
                                            </div>
                                        </Link>
                                        <button
                                            onClick={(e) => { e.preventDefault(); handleDeleteThread(thread.id); }}
                                            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-red-500/10 text-red-500 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-500/20 transition-all z-10"
                                            title="Sohbeti Sil"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            )}

            {/* Right Panel: Active Chat */}
            {showChat && (
                <div className="flex-1 flex flex-col bg-[#16172d] border border-white/5 rounded-3xl overflow-hidden shadow-[0_0_20px_rgba(77,124,255,0.2)] lg:flex relative">
                    {!thread_id ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-slate-500 gap-4 opacity-50 p-10">
                            <MessageSquare size={64} className="text-slate-600" />
                            <p className="text-lg font-bold text-center">Bir sohbet secin veya yeni mesaj gonderin.</p>
                        </div>
                    ) : (
                        <>
                            {/* Chat Context Header */}
                            <div className="bg-white/5 backdrop-blur-md border border-white/10 backdrop-blur-xl border-b border-white/5 flex flex-col z-10 shrink-0">
                                <div className="p-3 lg:p-4 flex items-center gap-3 border-b border-white/5 relative">
                                    <button onClick={() => navigate('/app/messages')} className="lg:hidden w-8 h-8 flex items-center justify-center bg-white/5 rounded-lg text-white">
                                        <ArrowLeft size={18} />
                                    </button>
                                    <div className="w-10 h-10 rounded-full border border-white/10 overflow-hidden shrink-0">
                                        <img src={getOtherParty(activeThread)?.avatar_url || `https://ui-avatars.com/api/?name=${getOtherParty(activeThread)?.full_name?.replace(' ', '+') || 'A'}&background=random`} className="w-full h-full object-cover" alt="" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-white text-base leading-tight">
                                            {getOtherParty(activeThread)?.full_name || 'Kullanici'}
                                        </h3>
                                        <p className="text-[10px] text-[#39ff14] uppercase tracking-widest font-bold flex items-center gap-1 mt-0.5">
                                            <span>Cevrimici</span>
                                        </p>
                                    </div>
                                </div>
                                {activeThread?.listing && (
                                    <div className="px-3 py-2 bg-[#16172d]/50 flex justify-between items-center cursor-pointer hover:bg-white/5 transition-colors group">
                                        <div className="flex items-center gap-3">
                                            {activeThread.listing.photo_url && (
                                                <div className="w-9 h-9 rounded-lg overflow-hidden shrink-0 border border-white/10">
                                                    <img src={activeThread.listing.photo_url.split(',')[0]} className="w-full h-full object-cover" alt="" />
                                                </div>
                                            )}
                                            <div>
                                                <p className="text-xs font-bold text-slate-300 truncate max-w-[150px] lg:max-w-xs">{activeThread.listing.title}</p>
                                                <p className="text-[10px] text-cyan-400 font-bold">{activeThread.listing.required_balance} TL</p>
                                            </div>
                                        </div>
                                        <Link to={`/app/market/${activeThread.listing_id}`} className="text-xs font-bold text-[#39ff14] flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#39ff14]/10 opacity-0 group-hover:opacity-100 transition-opacity">
                                            Ilana Git <ChevronRight size={14} />
                                        </Link>
                                    </div>
                                )}
                            </div>

                            {/* Messages List */}
                            <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-4 no-scrollbar bg-[#0b141a] relative">
                                <div className="absolute inset-0 bg-white/5 backdrop-blur-md border border-white/10 backdrop-blur-[2px]"></div>
                                <div className="relative z-10 flex flex-col space-y-4">
                                {loadingChat ? (
                                    <div className="flex justify-center p-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#39ff14]"></div></div>
                                ) : messages.length === 0 ? (
                                    <div className="text-center p-10 text-slate-400 text-sm">Mesajiniz yok.</div>
                                ) : (
                                    messages.map((msg, idx) => {
                                        const isMe = msg.sender_id === user?.id;
                                        return (
                                            <div key={msg.id || idx} className={`flex w-full gap-2 ${isMe ? 'justify-end' : 'justify-start'}`}>
                                                <div className="flex flex-col max-w-[80%] lg:max-w-[70%]">
                                                    <div className={`px-4 py-2.5 text-[14px] leading-relaxed shadow-sm relative group ${isMe
                                                        ? 'bg-indigo-600 text-white rounded-2xl rounded-tr-sm' 
                                                        : 'bg-white/5 backdrop-blur-md border border-white/10 text-slate-100 rounded-2xl rounded-tl-sm' 
                                                        }`}>
                                                        <span>{msg.content}</span>
                                                        <div className={`text-[10px] mt-1 text-right flex items-center justify-end gap-1 ${isMe ? 'text-white/60' : 'text-slate-400'}`}>
                                                            <span>{formatTime(msg.created_at)}</span>
                                                            {isMe && <span className="text-[#53bdeb] text-[8px]">✓✓</span>}
                                                        </div>
                                                        {isMe && (
                                                            <button 
                                                                onClick={() => handleDeleteMessage(msg.id)}
                                                                className="absolute -left-10 top-1/2 -translate-y-1/2 p-2 bg-red-500/10 text-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/20"
                                                                title="Sil"
                                                            >
                                                                <Trash2 size={14} />
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                                <div ref={messagesEndRef} />
                                </div>
                            </div>

                            {/* Message Input */}
                            <div className="p-3 lg:p-4 border-t border-white/5 bg-[#202c33] shrink-0 z-10 relative">
                                <form onSubmit={handleSendMessage} className="relative flex items-center gap-2 max-w-4xl mx-auto">
                                    <input
                                        type="text"
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        placeholder="Bir mesaj yazin..."
                                        className="flex-1 bg-[#2a3942] rounded-xl py-3.5 px-5 text-[15px] text-[#e9edef] focus:outline-none focus:ring-1 focus:ring-white/10 transition-shadow placeholder:text-[#8696a0]"
                                    />
                                    <button
                                        type="submit"
                                        disabled={!newMessage.trim()}
                                        className="w-12 h-12 shrink-0 bg-[#00a884] text-white rounded-xl flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#00a884]/90 transition-colors shadow-[0_0_15px_rgba(77,124,255,0.15)]"
                                    >
                                        <Send size={20} className="-ml-0.5" />
                                    </button>
                                </form>
                            </div>
                        </>
                    )}
                </div>
            )}
        </div>
    );
};

export default MessagesPage;
