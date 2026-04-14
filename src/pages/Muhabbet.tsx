import { useState, useEffect, useRef, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Send, Users, Bell, Image as ImageIcon, X, Mic, Square, Hash, Ban } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useNotifications } from '../hooks/useNotifications';



interface ChatMessage {
    id: string;
    text: string;
    senderId: string;
    senderName: string;
    senderAvatar: string | null;
    timestamp: string;
    isBot: boolean;
    imageUrl?: string; // New: added support for ephemeral image urls
    audioUrl?: string; // New: added support for ephemeral audio urls
    roomId: string; // New: added room tracking
}

interface OnlineUser {
    id: string;
    name: string;
    avatar: string | null;
}

interface ChatRoom {
    id: string;
    name: string;
    type: 'public' | 'private';
}

const GLOBAL_ROOM: ChatRoom = { id: 'public-chat', name: 'Global Chat', type: 'public' };

const Muhabbet = () => {
    const { profile, user } = useAuth();
    const { unreadCount } = useNotifications();
    const [newMessage, setNewMessage] = useState('');

    // Room Management States (Ephemeral only, no session storage)
    const [activeRoom, setActiveRoom] = useState<ChatRoom>(GLOBAL_ROOM);
    const [joinedRooms, setJoinedRooms] = useState<ChatRoom[]>([GLOBAL_ROOM]);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [unreadRooms, setUnreadRooms] = useState<string[]>([]);
    const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
    const [isBotTyping, setIsBotTyping] = useState(false);
    const [previousInteractionId, setPreviousInteractionId] = useState<string | null>(null);

    // Blocking State
    const blockedUsersRef = useRef<Set<string>>(new Set());
    
    // Fetch blocked users on mount
    useEffect(() => {
        if (!user) return;
        const fetchBlocks = async () => {
            const { data } = await supabase.from('user_blocks').select('blocked_id').eq('blocker_id', user.id);
            if (data) {
                 blockedUsersRef.current = new Set(data.map(d => d.blocked_id));
            }
        };
        fetchBlocks();
    }, [user]);

    const blockUser = async (userId: string) => {
        if (!user) return;
        blockedUsersRef.current.add(userId);
        await supabase.from('user_blocks').insert({ blocker_id: user.id, blocked_id: userId });
        
        setJoinedRooms((prev) => prev.filter((r) => r.id !== userId));
        if (activeRoom.id === userId) {
            setActiveRoom({ id: 'genel', name: 'Global Chat', type: 'public' });
        }
    };

    const closeRoom = (userId: string) => {
        setJoinedRooms((prev) => prev.filter((r) => r.id !== userId));
        if (activeRoom.id === userId) {
            setActiveRoom({ id: 'genel', name: 'Global Chat', type: 'public' });
        }
    };

    // Lightbox State
    const [lightboxImage, setLightboxImage] = useState<string | null>(null);

    // Audio Recording States
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);

    // Sidebar State
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const channelsRef = useRef<{ [key: string]: ReturnType<typeof supabase.channel> }>({});
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const recordingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // Filter messages for active room - Memoized to prevent redundant renders and effect triggers
    const activeMessages = useMemo(() =>
        messages.filter(m => m.roomId === activeRoom.id),
        [messages, activeRoom.id]
    );

    // Scroll to bottom only when message count changes or bot starts typing
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [activeMessages.length, isBotTyping]);

    useEffect(() => {
        if (!user) return;

        // Initialize Global Channel and Presence if not exists
        if (!channelsRef.current['public-chat']) {
            const globalChannel = supabase.channel('public-chat', {
                config: {
                    presence: { key: user.id },
                    broadcast: { ack: false }
                }
            });
            channelsRef.current['public-chat'] = globalChannel;

            globalChannel.on('broadcast', { event: 'message' }, (payload) => {
                const data = payload.payload as ChatMessage;
                if (!data.roomId || data.roomId === 'public-chat') {
                    setMessages((prev) => [...prev, data]);
                }
            });

            globalChannel.on('broadcast', { event: 'image-share' }, (payload) => {
                 const data = payload.payload as ChatMessage;
                 if (!data.roomId || data.roomId === 'public-chat') {
                     setMessages((prev) => [...prev, data]);
                 }
            });

            globalChannel.on('broadcast', { event: 'audio-share' }, (payload) => {
                 const data = payload.payload as ChatMessage;
                 if (!data.roomId || data.roomId === 'public-chat') {
                     setMessages((prev) => [...prev, data]);
                 }
            });

            // Handle Private Invites
            globalChannel.on('broadcast', { event: 'private_invite' }, (payload) => {
                const data = payload.payload;
                console.log("[DEBUG] Received private_invite:", data);
                if (data.inviter?.id && blockedUsersRef.current.has(data.inviter.id)) return;
                
                if (data.targetId === user.id) {
                    console.log("[DEBUG] Successfully matched targetId to user.id");
                    
                    const newRoom: ChatRoom = { id: data.inviter.id, name: `Özel: ${data.inviter.name}`, type: 'private' };
                    
                    setJoinedRooms(prev => {
                        if (!prev.find(r => r.id === data.inviter.id)) {
                            return [...prev, newRoom];
                        }
                        return prev;
                    });
                    
                    // Kullanıcı davet aldığında odayı hemen aktif et (Kullanıcı "oda oluşmuyor" diyordu, doğrudan karşına açsın)
                    setActiveRoom(newRoom);
                    
                    setUnreadRooms(prev => {
                        if (!prev.includes(data.inviter.id)) return [...prev, data.inviter.id];
                        return prev;
                    });
                }
            });

            // Handle Private Messages
            globalChannel.on('broadcast', { event: 'private_message' }, (payload) => {
                const data = payload.payload;
                
                const senderId = data.message?.sender_id || data.message?.senderId;
                if (senderId && blockedUsersRef.current.has(senderId)) return;

                const isMeTarget = data.targetId === user.id;
                const isMeSender = data.message.senderId === user.id || data.message.sender_id === user.id;

                if (isMeTarget || isMeSender) {
                    const otherId = isMeTarget ? (data.message.senderId || data.message.sender_id) : data.targetId;
                    
                    // Normalize message format
                    const rawMsg = data.message;
                    const msg: ChatMessage = {
                        id: rawMsg.id,
                        text: rawMsg.text || rawMsg.content,
                        senderId: rawMsg.senderId || rawMsg.sender_id,
                        senderName: rawMsg.senderName || rawMsg.sender_name,
                        senderAvatar: rawMsg.senderAvatar || rawMsg.avatar_url,
                        timestamp: rawMsg.timestamp || (rawMsg.created_at ? new Date(rawMsg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })),
                        isBot: false,
                        imageUrl: rawMsg.imageUrl,
                        audioUrl: rawMsg.audioUrl,
                        roomId: otherId
                    };

                    setMessages(prev => {
                        // Prevent duplicates
                        if (prev.some(m => m.id === msg.id)) return prev;
                        return [...prev, msg];
                    });

                    // Update UI unread state if not active
                    setActiveRoom(currentActive => {
                        if (isMeTarget && currentActive.id !== otherId) {
                            setUnreadRooms(prevUnread => {
                                if (!prevUnread.includes(otherId)) return [...prevUnread, otherId];
                                return prevUnread;
                            });
                        }
                        return currentActive;
                    });
                }
            });

            globalChannel
                .on('presence', { event: 'sync' }, () => {
                    const newState = globalChannel.presenceState();
                    const usersMap = new Map<string, OnlineUser>();

                    for (const id in newState) {
                        const presences = newState[id] as unknown as { userId?: string, user_id?: string, name?: string, full_name?: string, avatar?: string | null, avatar_url?: string | null }[];
                        if (presences.length > 0) {
                            const presence = presences[0];
                            const userId = presence.userId || presence.user_id || id;
                            usersMap.set(userId, {
                                id: userId,
                                name: presence.name || presence.full_name || 'Kullanıcı',
                                avatar: presence.avatar || presence.avatar_url || null
                            });
                        }
                    }
                    setOnlineUsers(Array.from(usersMap.values()));
                })
                .subscribe(async (status) => {
                    if (status === 'SUBSCRIBED') {
                        await globalChannel.track({
                            userId: user.id,
                            name: profile?.full_name || 'Kullanıcı',
                            avatar: profile?.avatar_url || null,
                            onlineAt: new Date().toISOString()
                        });
                    }
                });
        }

        // Sadece component unmount olduğunda public-chat'i temizle
        return () => {
            if (channelsRef.current['public-chat']) {
                channelsRef.current['public-chat'].untrack();
                supabase.removeChannel(channelsRef.current['public-chat']);
                delete channelsRef.current['public-chat'];
            }
        };
    }, [user?.id]); // Bağımlılık dizisi sadece user?.id

    // Removed fragmented channel usage map
    useEffect(() => {
        // Clear unread flag for active room
        setUnreadRooms(prev => prev.filter(id => id !== activeRoom.id));
    }, [activeRoom.id]);

    // Handle Image Selection and Client-Side Compression
    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !user || !profile) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;
                const maxWidth = 400;

                if (width > maxWidth) {
                    height = Math.round((height * maxWidth) / width);
                    width = maxWidth;
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx?.drawImage(img, 0, 0, width, height);

                // Compress to 60% JPEG
                const base64Image = canvas.toDataURL('image/jpeg', 0.6);

                // Check size (approximate)
                const sizeInBytes = Math.ceil((base64Image.length * 3) / 4);
                if (sizeInBytes > 500 * 1024) {
                    alert('Görsel sıkıştırılmasına rağmen çok büyük (>500KB).');
                    return;
                }

                sendEphemeralImage(base64Image);
            };
            img.src = event.target?.result as string;
        };
        reader.readAsDataURL(file);

        // Reset input
        e.target.value = '';
    };

    const sendEphemeralImage = async (base64Image: string) => {
        if (!user || !profile) return;
        const channel = channelsRef.current['public-chat'];
        if (!channel) return;

        const myMessage: ChatMessage = {
            id: Date.now().toString() + Math.random().toString(36).substring(7),
            text: 'Görsel paylaşıldı.',
            senderId: user.id,
            senderName: profile.full_name || 'Kullanıcı',
            senderAvatar: profile.avatar_url,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isBot: false,
            imageUrl: base64Image,
            roomId: activeRoom.id
        };

        // Render locally
        setMessages((prev) => [...prev, myMessage]);

        // Broadcast to others
        if (activeRoom.type === 'private') {
            await channel.send({
                type: 'broadcast',
                event: 'private_message',
                payload: {
                    targetId: activeRoom.id,
                    message: myMessage
                }
            });
        } else {
            await channel.send({
                type: 'broadcast',
                event: 'image-share',
                payload: myMessage,
            });
        }
    };

    // Audio Recording Logic
    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = () => {
                if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
                setIsRecording(false);
                setRecordingTime(0);

                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });

                // Convert blob to base64
                const reader = new FileReader();
                reader.readAsDataURL(audioBlob);
                reader.onloadend = () => {
                    const base64Audio = reader.result as string;
                    // Approximate size check
                    const sizeInBytes = Math.ceil((base64Audio.length * 3) / 4);
                    // allow up to ~1.5MB for 15s audio usually
                    if (sizeInBytes > 1024 * 1024 * 2) {
                        alert('Ses dosyası çok büyük.');
                        return;
                    }
                    sendEphemeralAudio(base64Audio);
                };

                // Stop tracks to release mic
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorder.start();
            setIsRecording(true);
            setRecordingTime(0);

            // Timer and auto-stop at 15s
            recordingIntervalRef.current = setInterval(() => {
                setRecordingTime(prev => {
                    if (prev >= 14) { // Auto stop at 15 seconds
                        stopRecording();
                        return 0;
                    }
                    return prev + 1;
                });
            }, 1000);

        } catch (error) {
            console.error("Error accessing microphone:", error);
            alert("Mikrofon erişimi reddedildi veya hata oluştu.");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
        }
    };

    const sendEphemeralAudio = async (base64Audio: string) => {
        if (!user || !profile) return;
        const channel = channelsRef.current['public-chat'];
        if (!channel) return;

        const myMessage: ChatMessage = {
            id: Date.now().toString() + Math.random().toString(36).substring(7),
            text: 'Sesli mesaj gönderdi.',
            senderId: user.id,
            senderName: profile.full_name || 'Kullanıcı',
            senderAvatar: profile.avatar_url,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isBot: false,
            audioUrl: base64Audio,
            roomId: activeRoom.id
        };

        // Render locally
        setMessages((prev) => [...prev, myMessage]);

        // Broadcast to others
        if (activeRoom.type === 'private') {
            await channel.send({
                type: 'broadcast',
                event: 'private_message',
                payload: {
                    targetId: activeRoom.id,
                    message: myMessage
                }
            });
        } else {
            await channel.send({
                type: 'broadcast',
                event: 'audio-share',
                payload: myMessage,
            });
        }
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        const channel = channelsRef.current['public-chat'];
        if (!newMessage.trim() || !user || !profile || !channel) return;

        const msgText = newMessage.trim();
        setNewMessage(''); // optimistic clear

        const myMessage: ChatMessage = {
            id: Date.now().toString() + Math.random().toString(36).substring(7),
            text: msgText,
            senderId: user.id,
            senderName: profile.full_name || 'Kullanıcı',
            senderAvatar: profile.avatar_url,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isBot: false,
            roomId: activeRoom.id,
        };

        // Render locally immediately
        setMessages((prev) => [...prev, myMessage]);

        // Broadcast to others (no DB save based on current implementation)
        if (activeRoom.type === 'private') {
            await channel.send({
                type: 'broadcast',
                event: 'private_message',
                payload: {
                    targetId: activeRoom.id,
                    message: myMessage
                }
            });
        } else {
            await channel.send({
                type: 'broadcast',
                event: 'message',
                payload: myMessage,
            });
        }

        // Check for bot trigger (Only in Global Chat for now)
        if (activeRoom.type === 'public') {
            const isBotTriggered = msgText.toLowerCase().includes('@workigom') || msgText.toLowerCase().includes('/workigom');

            if (isBotTriggered) {
                setIsBotTyping(true);
                try {
                    // Manual fetch as requested to test verify_jwt = false
                    const response = await fetch('https://toqroogfufzgxsxemfeh.supabase.co/functions/v1/gemini-bot', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            message: msgText,
                            user_name: profile.full_name,
                            previous_interaction_id: previousInteractionId
                        }),
                    });

                    const data = await response.json();
                    const botReply = data?.response || "Sanırım sistemlerimde bir arıza var...";

                    if (data?.interaction_id) {
                        setPreviousInteractionId(data.interaction_id);
                    }

                    if (!response.ok || data?.error) {
                        console.error("Edge Function error:", data?.error || response.statusText);
                    }


                    const botMessage: ChatMessage = {
                        id: Date.now().toString() + '-bot',
                        text: botReply,
                        senderId: 'bot-1',
                        senderName: 'Workigom AI',
                        senderAvatar: null,
                        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                        isBot: true,
                        roomId: activeRoom.id,
                    };

                    setMessages((prev) => [...prev, botMessage]);

                    await channel.send({
                        type: 'broadcast',
                        event: 'message',
                        payload: botMessage,
                    });
                } catch (err) {
                    console.error("Bot error:", err);
                    const errorMessage: ChatMessage = {
                        id: Date.now().toString() + '-err',
                        text: "Sistem meşgul, lütfen daha sonra tekrar deneyin.",
                        senderId: 'bot-1',
                        senderName: 'Workigom AI',
                        senderAvatar: null,
                        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                        isBot: true,
                        roomId: activeRoom.id,
                    }
                    setMessages((prev) => [...prev, errorMessage]);
                } finally {
                    setIsBotTyping(false);
                }
            }
        }
    };

    const handleUserDoubleClick = async (targetUser: OnlineUser) => {
        if (!user || user.id === targetUser.id) return;

        const roomId = targetUser.id;
        const roomName = `Özel: ${targetUser.name}`;

        const newRoom: ChatRoom = { id: roomId, name: roomName, type: 'private' };

        if (!joinedRooms.find(r => r.id === roomId)) {
            setJoinedRooms(prev => [...prev, newRoom]);
        }
        
        setActiveRoom(newRoom);
        setIsSidebarOpen(false);

        // Send a private invite blindly over public-chat so their UI updates immediately
        const channel = channelsRef.current['public-chat'];
        if (channel) {
             console.log("[DEBUG] Sending private_invite to targetUser:", targetUser);
             try {
                 await channel.send({
                     type: 'broadcast',
                     event: 'private_invite',
                     payload: {
                         targetId: targetUser.id,
                         inviter: { id: user.id, name: profile?.full_name || 'Kullanıcı' }
                     }
                 });
                 console.log("[DEBUG] Sent private_invite successfully");
             } catch(e) {
                 console.error("[DEBUG] Error sending private_invite:", e);
             }
        }
    };

    return (
        <div className="flex-1 flex w-full flex-col bg-[#0a0b1e] overflow-hidden border-none animate-in fade-in duration-500">
            {/* Lightbox */}
            {lightboxImage && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-in fade-in cursor-zoom-out"
                    onClick={() => setLightboxImage(null)}
                >
                    <div className="relative max-w-4xl w-full flex flex-col items-center">
                        <span className="absolute -top-10 text-slate-400 font-bold text-xs uppercase mb-2">
                            Anlık Veri - Sayfa yenilendiğinde silinir
                        </span>
                        <img
                            src={lightboxImage}
                            alt="Ephemeral"
                            className="max-h-[85vh] max-w-full rounded-2xl border border-white/10 object-contain shadow-2xl"
                        />
                        <button className="absolute top-2 right-2 p-2 bg-black/50 text-white rounded-full hover:bg-black/80 transition" onClick={() => setLightboxImage(null)}>
                            <X size={24} />
                        </button>
                    </div>
                </div>
            )}

            {/* Top Navigation Bar */}
            <header className="flex h-16 w-full items-center justify-between border-b border-white/5 bg-[#111226]/80 px-4 md:px-6 backdrop-blur-md shrink-0">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 border border-white/10 shadow-sm">
                            <Hash className="text-indigo-400" size={20} />
                        </div>
                        <h1 className="hidden text-xl font-bold tracking-tight text-white sm:block">Global Sohbet</h1>
                    </div>

                                   <div className="flex items-center gap-2 relative">
                            <select
                                value={activeRoom.id}
                                onChange={(e) => {
                                    const room = joinedRooms.find(r => r.id === e.target.value);
                                    if (room) setActiveRoom(room);
                                }}
                                className={`bg-slate-900/50 text-white text-sm font-semibold rounded-lg border px-3 py-1.5 outline-none appearance-none pr-8 cursor-pointer transition-all ${
                                    unreadRooms.some(id => id !== activeRoom.id) 
                                    ? 'border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)] animate-pulse' 
                                    : 'border-white/10 hover:border-indigo-500/50 focus:border-indigo-500'
                                }`}
                            >
                                {joinedRooms.map(room => (
                                    <option key={room.id} value={room.id} className="bg-[#111226]">
                                        {room.name === 'Global Chat' ? 'Genel Sohbet' : room.name} {unreadRooms.includes(room.id) && room.id !== activeRoom.id ? ' (YENİ MESAJ)' : ''}
                                    </option>
                                ))}
                            </select>
                            <div className="absolute inset-y-0 right-2 flex items-center pointer-events-none text-slate-500">
                                <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" fillRule="evenodd"></path></svg>
                            </div>
                        </div>

                        {activeRoom.type === 'private' && (
                            <div className="flex items-center gap-2 ml-2">
                                <button 
                                    onClick={() => closeRoom(activeRoom.id)} 
                                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                                    title="Sohbeti Kapat"
                                >
                                    <X size={16} />
                                </button>
                                <button 
                                    onClick={() => blockUser(activeRoom.id)} 
                                    className="p-1.5 rounded-lg bg-red-900/30 hover:bg-red-900/50 text-red-400 hover:text-red-300 transition-colors"
                                    title="Kullanıcıyı Engelle ve Sohbeti Kapat"
                                >
                                    <Ban size={16} />
                                </button>
                            </div>
                        )}
                </div>

                <div className="flex items-center gap-3">
                    <Link to="/app/notifications" className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-indigo-400 transition-all relative">
                        <Bell size={20} />
                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center border-2 border-[#111226]">
                                {unreadCount > 9 ? '9+' : unreadCount}
                            </span>
                        )}
                    </Link>
                    <button
                        className="md:hidden flex items-center justify-center h-10 w-10 bg-white/5 rounded-xl text-slate-300 hover:text-white transition-colors"
                        onClick={() => setIsSidebarOpen(true)}
                    >
                        <Users size={18} />
                    </button>
                </div>
            </header>

            {/* Main Content Area */}
            <main className="flex flex-1 overflow-hidden relative">
                {/* Chat Flow Section */}
                <section className="flex flex-1 flex-col bg-[#0a0b1e] relative z-10">
                    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 no-scrollbar">
                        <div className="flex justify-center mb-4">
                            <span className="rounded-full bg-slate-900 border border-white/5 px-4 py-1.5 text-[11px] font-medium text-slate-500">
                                {activeRoom.type === 'public'
                                    ? 'Genel Sohbet. Şifreli oturuma hoş geldiniz.'
                                    : `${activeRoom.name} ile özel odadasınız. Mesajlar saklanmaz.`}
                            </span>
                        </div>

                        {activeMessages.map((msg: ChatMessage) => {
                            const isMe = msg.senderId === user?.id;

                            if (msg.isBot) {
                                return (
                                    <div key={msg.id} className="flex items-start gap-3 md:gap-4 animate-in slide-in-from-left-4 duration-300">
                                        <div className="h-10 w-10 shrink-0 rounded-xl bg-slate-800 border border-white/10 flex items-center justify-center text-indigo-400 text-xl shadow-sm">
                                            🤖
                                        </div>
                                        <div className="flex flex-col gap-1 w-full max-w-[85%] md:max-w-md">
                                            <div className="flex items-center gap-2 px-1">
                                                <span className="text-[11px] font-bold text-slate-400">{msg.senderName}</span>
                                                <span className="bg-indigo-500/20 text-indigo-400 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase">AI</span>
                                                <span className="text-[9px] text-slate-500 uppercase font-medium">{msg.timestamp}</span>
                                            </div>
                                            <div className="bg-slate-800 text-slate-100 rounded-2xl rounded-tl-none px-4 py-2.5 text-sm leading-relaxed border border-white/5 shadow-sm">
                                                {msg.text}
                                            </div>
                                        </div>
                                    </div>
                                );
                            }

                            return (
                                <div key={msg.id} className={`flex ${isMe ? 'flex-row-reverse' : 'flex-row'} items-start gap-3 md:gap-4 animate-in slide-in-from-bottom-2 duration-300`}>
                                    <div
                                        className={`h-10 w-10 shrink-0 rounded-full border border-white/10 bg-slate-800 flex items-center justify-center overflow-hidden font-bold text-white uppercase cursor-pointer hover:border-white transition-colors`}
                                        onClick={() => {
                                            if (!isMe) {
                                                const ou = onlineUsers.find(u => u.id === msg.senderId);
                                                if (ou) handleUserDoubleClick(ou);
                                            }
                                        }}
                                    >
                                        {msg.senderAvatar ? (
                                            <img src={msg.senderAvatar} className="w-full h-full object-cover" alt="" />
                                        ) : msg.senderName.substring(0, 1)}
                                    </div>
                                    <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} gap-1 w-full max-w-[85%] md:max-w-lg`}>
                                        <div className={`flex ${isMe ? 'flex-row-reverse' : 'flex-row'} items-center gap-2 px-1`}>
                                            <span className="text-[11px] font-bold text-slate-400">{msg.senderName}</span>
                                            <span className="text-[9px] text-slate-500 uppercase font-medium">{msg.timestamp}</span>
                                        </div>
                                        <div className={`${isMe ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-800 text-slate-100 rounded-tl-none'} rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm border border-white/5`}>
                                            {msg.imageUrl ? (
                                                <div className="flex flex-col items-center gap-2">
                                                    <span className="text-[10px] text-white/50 italic border-b border-white/10 pb-1 w-full text-center">
                                                        Anlık Veri - Sayfa yenilendiğinde silinir
                                                    </span>
                                                    <img
                                                        src={msg.imageUrl}
                                                        alt="Shared"
                                                        className="max-w-[300px] w-full h-auto rounded-lg mt-1 cursor-zoom-in hover:opacity-95 transition-opacity bg-black/20"
                                                        onClick={() => setLightboxImage(msg.imageUrl!)}
                                                    />
                                                </div>
                                            ) : msg.audioUrl ? (
                                                <div className="flex flex-col items-start gap-1">
                                                    <span className="text-[10px] text-white/50 italic">
                                                        Sesli Mesaj (Anlık)
                                                    </span>
                                                    <audio
                                                        controls
                                                        src={msg.audioUrl}
                                                        className="h-10 mt-1 rounded-full shadow-lg"
                                                    />
                                                </div>
                                            ) : (
                                                msg.text
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}

                        {isBotTyping && activeRoom.type === 'public' && (
                            <div className="flex items-start gap-4">
                                <div className="h-10 w-10 shrink-0 rounded-xl bg-slate-800 flex items-center justify-center text-xl shadow-sm">🤖</div>
                                <div className="flex items-center bg-slate-800 px-4 py-3 rounded-2xl rounded-tl-none border border-white/5">
                                    <span className="flex gap-1">
                                        <div className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce"></div>
                                        <div className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                        <div className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                    </span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Chat Input Section */}
                    <div className="p-4 md:p-6 bg-[#0a0b1e] border-t border-white/5">
                        <form onSubmit={handleSendMessage} className="bg-slate-900 border border-white/10 rounded-2xl p-1.5 flex items-center gap-2 max-w-5xl mx-auto focus-within:border-indigo-500/50 transition-colors">
                            {/* Hidden File Input */}
                            <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageSelect} />

                            {activeRoom.type === 'private' && (
                                <div className="flex items-center">
                                    {!isRecording && (
                                        <button type="button" onClick={() => fileInputRef.current?.click()} className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:text-white transition-colors">
                                            <ImageIcon size={20} />
                                        </button>
                                    )}
                                    {isRecording ? (
                                        <button type="button" onClick={stopRecording} className="flex h-10 px-3 items-center justify-center gap-2 rounded-xl bg-red-500/10 text-red-500 border border-red-500/20">
                                            <Square size={14} className="fill-current animate-pulse" />
                                            <span className="text-xs font-bold">{recordingTime}s</span>
                                        </button>
                                    ) : (
                                        <button type="button" onClick={startRecording} className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:text-red-500 transition-colors">
                                            <Mic size={20} />
                                        </button>
                                    )}
                                </div>
                            )}

                            <input
                                className="flex-1 bg-transparent py-2.5 px-3 text-[15px] text-white placeholder:text-slate-600 outline-none"
                                placeholder={activeRoom.type === 'public' ? "Workigom AI'ı çağırmak için @workigom yazın..." : "Mesajınızı yazın..."}
                                type="text"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                disabled={isRecording}
                            />

                            <button
                                type="submit"
                                disabled={(!newMessage.trim() && !isRecording) || isRecording}
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md active:scale-95 disabled:opacity-50 transition-all">
                                <Send size={18} className="translate-x-0.5" />
                            </button>
                        </form>
                    </div>
                </section>

                {/* Mobile Overlay */}
                {isSidebarOpen && (
                    <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden" onClick={() => setIsSidebarOpen(false)}></div>
                )}

                {/* Sidebar: User List */}
                <aside
                    className={`fixed inset-y-0 right-0 z-50 w-72 flex flex-col border-l border-white/5 bg-[#111226] transition-transform duration-300 ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'} md:relative md:translate-x-0 shadow-2xl`}
                >
                    <div className="p-6 border-b border-white/5">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-bold text-white">Çevrimiçi</h3>
                            <span className="px-2 py-0.5 rounded-full bg-green-500/10 text-green-500 text-[10px] font-bold">{onlineUsers.length} Aktif</span>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-6 no-scrollbar">
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-4 px-2">Botlar</p>
                            <div className="bg-slate-900/50 rounded-2xl p-2">
                                <div className="flex items-center gap-3 p-2 rounded-xl border border-transparent hover:bg-white/5 transition-colors cursor-pointer"
                                    onClick={() => { setActiveRoom(GLOBAL_ROOM); setIsSidebarOpen(false); }}>
                                    <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-xl shadow-sm">🤖</div>
                                    <div>
                                        <p className="text-xs font-bold text-indigo-400">Workigom AI</p>
                                        <p className="text-[10px] text-slate-500">Global Asistan</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-4 px-2">Kullanıcılar</p>
                            <div className="space-y-1">
                                {onlineUsers.map(ou => (
                                    <div
                                        key={ou.id}
                                        className="flex items-center gap-3 p-3 rounded-2xl hover:bg-white/5 transition-colors cursor-pointer group"
                                        onDoubleClick={() => { handleUserDoubleClick(ou); setIsSidebarOpen(false); }}
                                    >
                                        <div className="relative shrink-0">
                                            <div className="w-10 h-10 rounded-full border border-white/10 overflow-hidden bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-400 shadow-sm">
                                                {ou.avatar ? <img src={ou.avatar} className="w-full h-full object-cover" alt="" /> : ou.name.substring(0, 1)}
                                            </div>
                                            <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#111226] bg-green-500 shadow-sm"></div>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs font-bold text-white truncate">{ou.name}</p>
                                            <p className="text-[10px] text-slate-500 font-medium">Kullanıcı</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </aside>
            </main>
        </div>
    );
};

export default Muhabbet;
