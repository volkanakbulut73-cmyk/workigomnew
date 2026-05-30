import { useState, useEffect, useRef, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Send, Users, Bell, Image as ImageIcon, X, Mic, Square, Hash, Ban, SmilePlus, Crown, ShieldCheck, Gamepad2, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useNotifications } from '../hooks/useNotifications';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import GlassCard from '../components/ui/GlassCard';

interface ChatMessage {
    id: string;
    text: string;
    senderId: string;
    senderName: string;
    senderAvatar: string | null;
    timestamp: string;
    isBot: boolean;
    imageUrl?: string;
    audioUrl?: string;
    roomId: string;
    reactions?: Record<string, number>;
}

interface OnlineUser {
    id: string;
    name: string;
    avatar: string | null;
    level?: number;
    roles?: string[];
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

    const [activeRoom, setActiveRoom] = useState<ChatRoom>(GLOBAL_ROOM);
    const [joinedRooms, setJoinedRooms] = useState<ChatRoom[]>([GLOBAL_ROOM]);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [unreadRooms, setUnreadRooms] = useState<string[]>([]);
    const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
    const [isBotTyping, setIsBotTyping] = useState(false);
    const [previousInteractionId, setPreviousInteractionId] = useState<string | null>(null);

    const blockedUsersRef = useRef<Set<string>>(new Set());
    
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
            setActiveRoom(GLOBAL_ROOM);
        }
    };

    const closeRoom = (userId: string) => {
        setJoinedRooms((prev) => prev.filter((r) => r.id !== userId));
        if (activeRoom.id === userId) {
            setActiveRoom(GLOBAL_ROOM);
        }
    };

    const [lightboxImage, setLightboxImage] = useState<string | null>(null);
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const channelsRef = useRef<{ [key: string]: ReturnType<typeof supabase.channel> }>({});
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const recordingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const activeMessages = useMemo(() =>
        messages.filter(m => m.roomId === activeRoom.id),
        [messages, activeRoom.id]
    );

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [activeMessages.length, isBotTyping]);

    useEffect(() => {
        if (!user) return;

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

            globalChannel.on('broadcast', { event: 'private_invite' }, (payload) => {
                const data = payload.payload;
                if (data.inviter?.id && blockedUsersRef.current.has(data.inviter.id)) return;
                
                if (data.targetId === user.id) {
                    setJoinedRooms(prev => {
                        if (!prev.find(r => r.id === data.inviter.id)) {
                            return [...prev, { id: data.inviter.id, name: `Özel: ${data.inviter.name}`, type: 'private' }];
                        }
                        return prev;
                    });
                    
                    setUnreadRooms(prev => {
                        if (!prev.includes(data.inviter.id)) return [...prev, data.inviter.id];
                        return prev;
                    });
                }
            });

            globalChannel.on('broadcast', { event: 'private_message' }, (payload) => {
                const data = payload.payload;
                const senderId = data.message?.sender_id || data.message?.senderId;
                if (senderId && blockedUsersRef.current.has(senderId)) return;

                const isMeTarget = data.targetId === user.id;
                const isMeSender = data.message.senderId === user.id || data.message.sender_id === user.id;

                if (isMeTarget || isMeSender) {
                    const otherId = isMeTarget ? (data.message.senderId || data.message.sender_id) : data.targetId;
                    const rawMsg = data.message;
                    const msg: ChatMessage = {
                        id: rawMsg.id,
                        text: rawMsg.text || rawMsg.content,
                        senderId: rawMsg.senderId || rawMsg.sender_id,
                        senderName: rawMsg.senderName || rawMsg.sender_name,
                        senderAvatar: rawMsg.senderAvatar || rawMsg.avatar_url,
                        timestamp: rawMsg.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                        isBot: false,
                        imageUrl: rawMsg.imageUrl,
                        audioUrl: rawMsg.audioUrl,
                        roomId: otherId
                    };

                    setMessages(prev => {
                        if (prev.some(m => m.id === msg.id)) return prev;
                        return [...prev, msg];
                    });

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
                        const presences = newState[id] as any[];
                        if (presences.length > 0) {
                            const presence = presences[0];
                            const userId = presence.userId || presence.user_id || id;
                            usersMap.set(userId, {
                                id: userId,
                                name: presence.name || presence.full_name || 'Kullanıcı',
                                avatar: presence.avatar || presence.avatar_url || null,
                                level: Math.floor(Math.random() * 50) + 1, // Mock level for design
                                roles: Math.random() > 0.8 ? ['premium'] : []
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

        return () => {
            if (channelsRef.current['public-chat']) {
                channelsRef.current['public-chat'].untrack();
                supabase.removeChannel(channelsRef.current['public-chat']);
                delete channelsRef.current['public-chat'];
            }
        };
    }, [user?.id]);

    useEffect(() => {
        setUnreadRooms(prev => prev.filter(id => id !== activeRoom.id));
    }, [activeRoom.id]);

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
                const maxWidth = 800;

                if (width > maxWidth) {
                    height = Math.round((height * maxWidth) / width);
                    width = maxWidth;
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx?.drawImage(img, 0, 0, width, height);

                const base64Image = canvas.toDataURL('image/jpeg', 0.8);
                sendEphemeralImage(base64Image);
            };
            img.src = event.target?.result as string;
        };
        reader.readAsDataURL(file);
        e.target.value = '';
    };

    const sendEphemeralImage = async (base64Image: string) => {
        if (!user || !profile) return;
        const channel = channelsRef.current['public-chat'];
        if (!channel) return;

        const myMessage: ChatMessage = {
            id: Date.now().toString(),
            text: 'Görsel paylaşıldı.',
            senderId: user.id,
            senderName: profile.full_name || 'Kullanıcı',
            senderAvatar: profile.avatar_url,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isBot: false,
            imageUrl: base64Image,
            roomId: activeRoom.id
        };

        setMessages((prev) => [...prev, myMessage]);

        if (activeRoom.type === 'private') {
            await channel.send({ type: 'broadcast', event: 'private_message', payload: { targetId: activeRoom.id, message: myMessage } });
        } else {
            await channel.send({ type: 'broadcast', event: 'image-share', payload: myMessage });
        }
    };

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) audioChunksRef.current.push(event.data);
            };

            mediaRecorder.onstop = () => {
                if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
                setIsRecording(false);
                setRecordingTime(0);

                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                const reader = new FileReader();
                reader.readAsDataURL(audioBlob);
                reader.onloadend = () => sendEphemeralAudio(reader.result as string);
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorder.start();
            setIsRecording(true);
            setRecordingTime(0);

            recordingIntervalRef.current = setInterval(() => {
                setRecordingTime(prev => {
                    if (prev >= 14) { stopRecording(); return 0; }
                    return prev + 1;
                });
            }, 1000);
        } catch (error) {
            console.error("Error accessing microphone:", error);
            alert("Mikrofon erişimi reddedildi.");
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
            id: Date.now().toString(),
            text: 'Sesli mesaj gönderdi.',
            senderId: user.id,
            senderName: profile.full_name || 'Kullanıcı',
            senderAvatar: profile.avatar_url,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isBot: false,
            audioUrl: base64Audio,
            roomId: activeRoom.id
        };

        setMessages((prev) => [...prev, myMessage]);

        if (activeRoom.type === 'private') {
            await channel.send({ type: 'broadcast', event: 'private_message', payload: { targetId: activeRoom.id, message: myMessage } });
        } else {
            await channel.send({ type: 'broadcast', event: 'audio-share', payload: myMessage });
        }
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        const channel = channelsRef.current['public-chat'];
        if (!newMessage.trim() || !user || !profile || !channel) return;

        const msgText = newMessage.trim();
        setNewMessage('');

        const myMessage: ChatMessage = {
            id: Date.now().toString(),
            text: msgText,
            senderId: user.id,
            senderName: profile.full_name || 'Kullanıcı',
            senderAvatar: profile.avatar_url,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isBot: false,
            roomId: activeRoom.id,
        };

        setMessages((prev) => [...prev, myMessage]);

        if (activeRoom.type === 'private') {
            await channel.send({ type: 'broadcast', event: 'private_message', payload: { targetId: activeRoom.id, message: myMessage } });
        } else {
            await channel.send({ type: 'broadcast', event: 'message', payload: myMessage });
        }

        if (activeRoom.type === 'public') {
            const isBotTriggered = msgText.toLowerCase().includes('@workigom') || msgText.toLowerCase().includes('/workigom');
            if (isBotTriggered) {
                setIsBotTyping(true);
                try {
                    const response = await fetch('https://toqroogfufzgxsxemfeh.supabase.co/functions/v1/gemini-bot', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ message: msgText, user_name: profile.full_name, previous_interaction_id: previousInteractionId }),
                    });
                    const data = await response.json();
                    if (data?.interaction_id) setPreviousInteractionId(data.interaction_id);

                    const botMessage: ChatMessage = {
                        id: Date.now().toString() + '-bot',
                        text: data?.response || "Sistemlerimde bir arıza var...",
                        senderId: 'bot-1',
                        senderName: 'Workigom AI',
                        senderAvatar: null,
                        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                        isBot: true,
                        roomId: activeRoom.id,
                    };
                    setMessages((prev) => [...prev, botMessage]);
                    await channel.send({ type: 'broadcast', event: 'message', payload: botMessage });
                } catch (err) {
                    console.error(err);
                } finally {
                    setIsBotTyping(false);
                }
            }
        }
    };

    const handleUserDoubleClick = async (targetUser: OnlineUser) => {
        if (!user || user.id === targetUser.id) return;
        const roomId = targetUser.id;
        const newRoom: ChatRoom = { id: roomId, name: `Özel: ${targetUser.name}`, type: 'private' };
        if (!joinedRooms.find(r => r.id === roomId)) setJoinedRooms(prev => [...prev, newRoom]);
        setActiveRoom(newRoom);
        setIsSidebarOpen(false);

        const channel = channelsRef.current['public-chat'];
        if (channel) {
             await channel.send({
                 type: 'broadcast',
                 event: 'private_invite',
                 payload: { targetId: targetUser.id, inviter: { id: user.id, name: profile?.full_name || 'Kullanıcı' } }
             });
        }
    };

    return (
        <div className="flex flex-1 w-full flex-col bg-[#070B1F] overflow-hidden animate-in fade-in duration-500">
            {lightboxImage && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in" onClick={() => setLightboxImage(null)}>
                    <img src={lightboxImage} alt="Ephemeral" className="max-h-[90vh] max-w-full rounded-2xl shadow-2xl" />
                    <button className="absolute top-6 right-6 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all backdrop-blur-md">
                        <X size={24} />
                    </button>
                </div>
            )}

            {/* Header */}
            <header className="flex h-[75px] w-full items-center justify-between border-b border-white/5 bg-[#11182E]/80 px-6 backdrop-blur-xl shrink-0 z-20">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#4D7CFF]/20 to-[#7A5CFF]/20 border border-white/10 text-[#4D7CFF] shadow-[0_0_15px_rgba(77,124,255,0.15)]">
                            <Hash size={24} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                                {activeRoom.name}
                                {activeRoom.type === 'public' && <Badge variant="premium" size="sm">GLOBAL</Badge>}
                            </h1>
                            <p className="text-xs text-[#A9B2D0]">
                                {activeRoom.type === 'public' ? 'Topluluk sohbetine hoş geldiniz' : 'Uçtan uca şifrelenmiş, anlık sohbet'}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {/* Room Selector */}
                    <div className="relative group hidden md:block">
                        <select
                            value={activeRoom.id}
                            onChange={(e) => {
                                const room = joinedRooms.find(r => r.id === e.target.value);
                                if (room) setActiveRoom(room);
                            }}
                            className={`glass appearance-none text-white text-sm font-semibold rounded-xl px-4 py-2.5 pr-10 outline-none cursor-pointer transition-all ${
                                unreadRooms.some(id => id !== activeRoom.id) ? 'border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.3)] animate-pulse' : 'hover:border-[#4D7CFF]/50'
                            }`}
                        >
                            {joinedRooms.map(room => (
                                <option key={room.id} value={room.id} className="bg-[#11182E]">
                                    {room.name} {unreadRooms.includes(room.id) && room.id !== activeRoom.id ? ' 🔴' : ''}
                                </option>
                            ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A9B2D0] pointer-events-none" size={16} />
                    </div>

                    {activeRoom.type === 'private' && (
                        <button onClick={() => closeRoom(activeRoom.id)} className="w-10 h-10 rounded-xl glass flex items-center justify-center text-[#A9B2D0] hover:text-white hover:bg-white/10 transition-all">
                            <X size={18} />
                        </button>
                    )}
                    <button className="md:hidden w-10 h-10 rounded-xl glass flex items-center justify-center text-[#A9B2D0] hover:text-white transition-all" onClick={() => setIsSidebarOpen(true)}>
                        <Users size={18} />
                    </button>
                </div>
            </header>

            <main className="flex flex-1 overflow-hidden relative bg-[url('/noise.png')] bg-repeat bg-[length:100px_100px] bg-blend-overlay">
                {/* Chat Flow */}
                <section className="flex flex-1 flex-col relative z-10">
                    <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 no-scrollbar relative">
                        {/* Background glowing orb */}
                        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#4D7CFF] rounded-full mix-blend-screen filter blur-[150px] opacity-10 pointer-events-none"></div>

                        {activeMessages.map((msg: ChatMessage) => {
                            const isMe = msg.senderId === user?.id;

                            if (msg.isBot) {
                                return (
                                    <div key={msg.id} className="flex items-start gap-4 animate-in slide-in-from-left-4 duration-500">
                                        <div className="relative shrink-0">
                                            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-[#4D7CFF] to-[#7A5CFF] flex items-center justify-center text-white shadow-[0_0_20px_rgba(77,124,255,0.4)] border border-white/20">
                                                <Gamepad2 size={24} />
                                            </div>
                                            <span className="absolute -bottom-1 -right-1 bg-[#00FF88] w-4 h-4 rounded-full border-2 border-[#070B1F]"></span>
                                        </div>
                                        <div className="flex flex-col gap-1 w-full max-w-[85%] md:max-w-xl">
                                            <div className="flex items-center gap-2 px-1">
                                                <span className="text-sm font-bold text-white flex items-center gap-1">
                                                    {msg.senderName}
                                                    <ShieldCheck size={14} className="text-[#00FF88]" />
                                                </span>
                                                <Badge variant="premium" size="sm">SYSTEM</Badge>
                                                <span className="text-[11px] text-[#A9B2D0] font-medium">{msg.timestamp}</span>
                                            </div>
                                            <GlassCard className="p-4 mt-1 rounded-tl-none border-[#4D7CFF]/30">
                                                <p className="text-[15px] leading-relaxed text-white/90">{msg.text}</p>
                                            </GlassCard>
                                        </div>
                                    </div>
                                );
                            }

                            return (
                                <div key={msg.id} className={`flex ${isMe ? 'flex-row-reverse' : 'flex-row'} items-start gap-4 animate-in slide-in-from-bottom-4 duration-300 group`}>
                                    <div className="shrink-0 cursor-pointer hover:scale-105 transition-transform" onClick={() => { if (!isMe) { const ou = onlineUsers.find(u => u.id === msg.senderId); if (ou) handleUserDoubleClick(ou); } }}>
                                        <Avatar src={msg.senderAvatar} fallback={msg.senderName} size="lg" status="online" />
                                    </div>
                                    <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} gap-1 w-full max-w-[85%] md:max-w-xl`}>
                                        <div className={`flex ${isMe ? 'flex-row-reverse' : 'flex-row'} items-center gap-2 px-1`}>
                                            <span className="text-sm font-bold text-white flex items-center gap-1">
                                                {msg.senderName}
                                                {msg.senderName.includes('VIP') && <Crown size={14} className="text-[#FFD700]" />}
                                            </span>
                                            <span className="text-[11px] text-[#A9B2D0] font-medium">{msg.timestamp}</span>
                                        </div>
                                        <div className={`relative mt-1 group-hover:shadow-lg transition-shadow ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                                            <div className={`
                                                px-5 py-3.5 text-[15px] leading-relaxed shadow-sm border
                                                ${isMe 
                                                    ? 'bg-gradient-to-br from-[#4D7CFF] to-[#7A5CFF] text-white rounded-2xl rounded-tr-none border-[#7A5CFF]/50 shadow-[0_4px_20px_rgba(77,124,255,0.2)]' 
                                                    : 'glass text-[#E2E8F0] rounded-2xl rounded-tl-none hover:bg-[#1E293B]/80'
                                                }
                                            `}>
                                                {msg.imageUrl ? (
                                                    <img src={msg.imageUrl} alt="Shared" className="max-w-[300px] md:max-w-[400px] w-full rounded-xl cursor-zoom-in hover:opacity-90 transition-opacity" onClick={() => setLightboxImage(msg.imageUrl!)} />
                                                ) : msg.audioUrl ? (
                                                    <audio controls src={msg.audioUrl} className="h-12 w-[250px] custom-audio" />
                                                ) : (
                                                    <p>{msg.text}</p>
                                                )}
                                            </div>
                                            
                                            {/* Mock Reaction Button (Shows on hover) */}
                                            <div className={`absolute top-1/2 -translate-y-1/2 ${isMe ? '-left-12' : '-right-12'} opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1`}>
                                                <button className="w-8 h-8 rounded-full glass flex items-center justify-center text-[#A9B2D0] hover:text-white hover:scale-110 transition-all">
                                                    <SmilePlus size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                        {isBotTyping && (
                            <div className="flex items-start gap-4">
                                <div className="h-12 w-12 rounded-2xl bg-[#11182E] flex items-center justify-center border border-white/10 shadow-sm"><Gamepad2 size={20} className="text-[#A9B2D0]" /></div>
                                <GlassCard className="px-5 py-4 rounded-tl-none w-24">
                                    <div className="flex justify-center gap-1.5">
                                        <div className="w-2 h-2 rounded-full bg-[#4D7CFF] animate-bounce"></div>
                                        <div className="w-2 h-2 rounded-full bg-[#7A5CFF] animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                        <div className="w-2 h-2 rounded-full bg-[#00FF88] animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                    </div>
                                </GlassCard>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="p-4 md:p-6 border-t border-white/5 bg-[#070B1F]/80 backdrop-blur-xl">
                        <form onSubmit={handleSendMessage} className="max-w-5xl mx-auto relative">
                            <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageSelect} />
                            <div className="glass rounded-2xl flex items-end p-2 focus-within:border-[#4D7CFF]/50 focus-within:shadow-[0_0_20px_rgba(77,124,255,0.15)] transition-all">
                                
                                <div className="flex items-center gap-1 pb-1 pl-2">
                                    <button type="button" onClick={() => fileInputRef.current?.click()} className="p-2.5 rounded-xl text-[#A9B2D0] hover:text-white hover:bg-white/10 transition-colors">
                                        <ImageIcon size={22} />
                                    </button>
                                    {isRecording ? (
                                        <button type="button" onClick={stopRecording} className="flex h-10 px-3 items-center gap-2 rounded-xl bg-red-500/20 text-red-400 border border-red-500/30 animate-pulse">
                                            <Square size={14} className="fill-current" />
                                            <span className="font-bold">{recordingTime}s</span>
                                        </button>
                                    ) : (
                                        <button type="button" onClick={startRecording} className="p-2.5 rounded-xl text-[#A9B2D0] hover:text-white hover:bg-white/10 transition-colors">
                                            <Mic size={22} />
                                        </button>
                                    )}
                                </div>

                                <textarea
                                    className="flex-1 max-h-32 min-h-[44px] bg-transparent py-3 px-4 text-[15px] text-white placeholder:text-[#64748B] outline-none resize-none"
                                    placeholder={activeRoom.type === 'public' ? "Workigom AI için @workigom yaz..." : "Mesajını yaz..."}
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    disabled={isRecording}
                                    rows={1}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault();
                                            handleSendMessage(e as any);
                                        }
                                    }}
                                />

                                <div className="pb-1 pr-1">
                                    <button
                                        type="submit"
                                        disabled={(!newMessage.trim() && !isRecording) || isRecording}
                                        className="h-11 w-11 rounded-xl bg-gradient-to-br from-[#4D7CFF] to-[#7A5CFF] text-white flex items-center justify-center shadow-[0_4px_15px_rgba(77,124,255,0.4)] disabled:opacity-50 disabled:shadow-none transition-all hover:scale-105 active:scale-95"
                                    >
                                        <Send size={20} className="translate-x-0.5" />
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </section>

                {/* Sidebar Users */}
                <aside className={`fixed inset-y-0 right-0 z-50 w-[300px] flex flex-col border-l border-white/5 bg-[#11182E]/95 backdrop-blur-2xl transition-transform duration-300 ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'} md:relative md:translate-x-0`}>
                    <div className="p-6 border-b border-white/5">
                        <div className="flex items-center justify-between">
                            <h3 className="font-bold text-white flex items-center gap-2">
                                <Users size={18} className="text-[#4D7CFF]" />
                                Topluluk
                            </h3>
                            <Badge variant="success" size="sm">{onlineUsers.length} Aktif</Badge>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-6 no-scrollbar">
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-widest text-[#64748B] mb-3 px-2 flex items-center gap-2">
                                <ShieldCheck size={14} /> Yapay Zeka
                            </p>
                            <div className="glass rounded-2xl p-2 cursor-pointer hover:border-[#4D7CFF]/50 transition-colors" onClick={() => { setActiveRoom(GLOBAL_ROOM); setIsSidebarOpen(false); }}>
                                <div className="flex items-center gap-3 p-2">
                                    <Avatar fallback="AI" status="online" size="md" className="ring-2 ring-[#4D7CFF]/30 rounded-full" />
                                    <div>
                                        <p className="text-[13px] font-bold text-[#4D7CFF] flex items-center gap-1">Workigom AI <Badge variant="primary" size="sm" className="ml-1 text-[8px] px-1 py-0 border-none">BOT</Badge></p>
                                        <p className="text-[11px] text-[#A9B2D0]">Sistem Yöneticisi</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-widest text-[#64748B] mb-3 px-2">Kullanıcılar</p>
                            <div className="space-y-1">
                                {onlineUsers.map(ou => (
                                    <div key={ou.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-colors cursor-pointer group" onDoubleClick={() => { handleUserDoubleClick(ou); setIsSidebarOpen(false); }}>
                                        <Avatar src={ou.avatar} fallback={ou.name} status="online" size="md" />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-[13px] font-bold text-white truncate flex items-center gap-1">
                                                {ou.name}
                                                {ou.roles?.includes('premium') && <Crown size={12} className="text-[#FFD700]" />}
                                            </p>
                                            <p className="text-[11px] text-[#00FF88] font-medium">Level {ou.level || 1}</p>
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
