import { useState, useEffect, useRef, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Send, Users, Bell, Image as ImageIcon, X, Mic, Square, Hash } from 'lucide-react';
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

    // Room Management States
    const [activeRoom, setActiveRoom] = useState<ChatRoom>(GLOBAL_ROOM);
    const [joinedRooms, setJoinedRooms] = useState<ChatRoom[]>([GLOBAL_ROOM]);

    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
    const [isBotTyping, setIsBotTyping] = useState(false);
    const [previousInteractionId, setPreviousInteractionId] = useState<string | null>(null);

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
        if (!user || !profile) return;

        // Initialize Global Channel and Presence if not exists
        if (!channelsRef.current['public-chat']) {
            const globalChannel = supabase.channel('public-chat');
            channelsRef.current['public-chat'] = globalChannel;

            globalChannel.on('broadcast', { event: 'message' }, (payload) => {
                setMessages((prev) => [...prev, payload.payload as ChatMessage]);
            });

            globalChannel.on('broadcast', { event: 'image-share' }, (payload) => {
                setMessages((prev) => [...prev, payload.payload as ChatMessage]);
            });

            globalChannel.on('broadcast', { event: 'audio-share' }, (payload) => {
                setMessages((prev) => [...prev, payload.payload as ChatMessage]);
            });

            globalChannel
                .on('presence', { event: 'sync' }, () => {
                    const newState = globalChannel.presenceState();
                    const usersMap = new Map<string, OnlineUser>();

                    for (const id in newState) {
                        const presences = newState[id] as unknown as { userId: string, name: string, avatar: string | null }[];
                        if (presences.length > 0) {
                            const presence = presences[0];
                            usersMap.set(presence.userId, {
                                id: presence.userId,
                                name: presence.name,
                                avatar: presence.avatar
                            });
                        }
                    }
                    setOnlineUsers(Array.from(usersMap.values()));
                })
                .subscribe(async (status) => {
                    if (status === 'SUBSCRIBED') {
                        await globalChannel.track({
                            userId: user.id,
                            name: profile.full_name || 'Kullanıcı',
                            avatar: profile.avatar_url,
                            onlineAt: new Date().toISOString()
                        });
                    }
                });
        }

        // Handle Private Room Subscriptions dynamically based on joinedRooms
        joinedRooms.forEach(room => {
            if (!channelsRef.current[room.id]) {
                const roomChannel = supabase.channel(room.id);
                channelsRef.current[room.id] = roomChannel;

                roomChannel.on('broadcast', { event: 'message' }, (payload) => {
                    setMessages((prev) => [...prev, payload.payload as ChatMessage]);
                });

                roomChannel.on('broadcast', { event: 'image-share' }, (payload) => {
                    setMessages((prev) => [...prev, payload.payload as ChatMessage]);
                });

                roomChannel.on('broadcast', { event: 'audio-share' }, (payload) => {
                    setMessages((prev) => [...prev, payload.payload as ChatMessage]);
                });

                roomChannel.subscribe();
            }
        });

        // Cleanup function (unsubscribes happen typically on component unmount to maintain BG listening)
        return () => {
            // Unsubscribe from channels on unmount to clean up presence properly
            if (channelsRef.current['public-chat']) {
                channelsRef.current['public-chat'].untrack();
            }

            Object.values(channelsRef.current).forEach(channel => {
                supabase.removeChannel(channel);
            });
            channelsRef.current = {};
        };
    }, [user, profile, joinedRooms]);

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
        const channel = channelsRef.current[activeRoom.id];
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

        // Broadcast to others without DB insert
        await channel.send({
            type: 'broadcast',
            event: 'image-share',
            payload: myMessage,
        });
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
        const channel = channelsRef.current[activeRoom.id];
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
        await channel.send({
            type: 'broadcast',
            event: 'audio-share',
            payload: myMessage,
        });
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        const channel = channelsRef.current[activeRoom.id];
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
        await channel.send({
            type: 'broadcast',
            event: 'message',
            payload: myMessage,
        });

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

    const handleUserDoubleClick = (targetUser: OnlineUser) => {
        if (!user || user.id === targetUser.id) return;

        // Generate deterministic private room ID
        const ids = [user.id, targetUser.id].sort();
        const roomId = `private_${ids[0]}_${ids[1]}`;
        const roomName = `Özel: ${targetUser.name}`;

        const newRoom: ChatRoom = { id: roomId, name: roomName, type: 'private' };

        if (!joinedRooms.find(r => r.id === roomId)) {
            setJoinedRooms(prev => [...prev, newRoom]);
        }

        setActiveRoom(newRoom);
    };

    return (
        <div className="flex-1 flex w-full flex-col bg-[#0B132B] md:rounded-none overflow-hidden border-none shadow-2xl animate-in fade-in duration-500">
            <style>{`
                .glass-panel-chat {
                    background: rgba(28, 37, 65, 0.7);
                    backdrop-filter: blur(12px);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                }
                .neon-border-pink {
                    box-shadow: 0 0 10px rgba(255, 0, 127, 0.3);
                    border: 1px solid rgba(255, 0, 127, 0.5);
                }
                .neon-border-cyan {
                    box-shadow: 0 0 10px rgba(0, 255, 255, 0.3);
                    border: 1px solid rgba(0, 255, 255, 0.5);
                }
                .chat-scrollbar::-webkit-scrollbar {
                    width: 4px;
                }
                .chat-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .chat-scrollbar::-webkit-scrollbar-thumb {
                    background: rgba(0, 255, 255, 0.2);
                    border-radius: 10px;
                }
                
                /* Custom Audio Player Styles */
                audio::-webkit-media-controls-panel {
                    background-color: rgba(28, 37, 65, 0.9);
                }
                audio::-webkit-media-controls-play-button,
                audio::-webkit-media-controls-mute-button {
                    background-color: rgba(255, 0, 127, 0.2);
                    border-radius: 50%;
                }
                audio::-webkit-media-controls-current-time-display,
                audio::-webkit-media-controls-time-remaining-display {
                    color: white;
                }
            `}</style>

            {/* Lightbox */}
            {lightboxImage && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in cursor-zoom-out"
                    onClick={() => setLightboxImage(null)}
                >
                    <div className="relative max-w-4xl w-full flex flex-col items-center">
                        <span className="absolute -top-10 text-[#FF007F] font-bold text-sm tracking-wider uppercase mb-2 drop-shadow-[0_0_8px_rgba(255,0,127,0.8)]">
                            ⚠️ Anlık Veri - Sayfa yenilendiğinde silinir
                        </span>
                        <img
                            src={lightboxImage}
                            alt="Ephemeral"
                            className="max-h-[85vh] max-w-full rounded-2xl neon-border-cyan object-contain"
                        />
                        <button className="absolute top-2 right-2 p-2 bg-black/50 text-white rounded-full hover:bg-black/80 transition" onClick={() => setLightboxImage(null)}>
                            <X size={24} />
                        </button>
                    </div>
                </div>
            )}

            {/* Top Navigation Bar */}
            <header className="flex h-16 w-full items-center justify-between border-b border-white/10 bg-[#1C2541]/50 px-4 md:px-6 backdrop-blur-md shrink-0">
                <div className="flex items-center gap-4 md:gap-6">
                    <div className="flex items-center gap-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF007F] shadow-[0_0_15px_rgba(255,0,127,0.5)]">
                            <Hash className="text-white" size={20} />
                        </div>
                        <h1 className="hidden text-xl font-bold tracking-tight text-white sm:block">{"WORKİGOM"}<span className="text-[#FF007F]">{"<CHAT>"}</span></h1>
                    </div>

                    {/* Room Selector Dropdown */}
                    <div className="relative ml-2 md:ml-6 group">
                        <select
                            value={activeRoom.id}
                            onChange={(e) => {
                                const room = joinedRooms.find(r => r.id === e.target.value);
                                if (room) setActiveRoom(room);
                            }}
                            className="bg-[#0B132B]/80 text-white text-sm font-semibold rounded-lg border border-white/20 px-3 py-1.5 outline-none focus:ring-2 focus:ring-[#FF007F] appearance-none pr-8 cursor-pointer"
                        >
                            {joinedRooms.map(room => (
                                <option key={room.id} value={room.id} className="bg-[#1C2541]">
                                    {room.name}
                                </option>
                            ))}
                        </select>
                        <div className="absolute inset-y-0 right-2 flex items-center pointer-events-none text-slate-400">
                            <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" fillRule="evenodd"></path></svg>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <Link to="/app/notifications" className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-[#FF007F] transition-all relative">
                        <Bell size={20} />
                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center border-2 border-[#1C2541]">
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
                <section className="flex flex-1 flex-col bg-[#0B132B]/50 relative z-10">
                    {/* Messages List */}
                    <div className="chat-scrollbar flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
                        {/* System Message */}
                        <div className="flex justify-center">
                            <span className="rounded-full bg-white/5 px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400 border border-white/5 text-center shadow-sm">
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
                                        <div className="h-10 w-10 shrink-0 rounded-2xl bg-[#0a0b1e] border border-[#FF007F]/50 flex items-center justify-center text-[#FF007F] shadow-[0_0_15px_rgba(255,0,127,0.3)] text-xl">
                                            🤖
                                        </div>
                                        <div className="flex flex-col gap-1 w-full max-w-[85%] md:max-w-md">
                                            <div className="flex items-center gap-2 px-1">
                                                <span className="text-xs font-bold text-[#FF007F]">{msg.senderName}</span>
                                                <span className="flex items-center gap-1 rounded bg-[#FF007F]/20 px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#FF007F]">AI</span>
                                                <span className="text-[9px] text-slate-500">{msg.timestamp}</span>
                                            </div>
                                            <div className="glass-panel-chat rounded-2xl rounded-tl-none px-4 py-2.5 text-xs leading-relaxed text-slate-100 border-[#FF007F]/20 shadow-md">
                                                {msg.text}
                                            </div>
                                        </div>
                                    </div>
                                );
                            }

                            return (
                                <div key={msg.id} className={`flex ${isMe ? 'flex-row-reverse' : 'flex-row'} items-start gap-3 md:gap-4 animate-in slide-in-from-bottom-2 duration-300`}>
                                    <div
                                        className={`h-10 w-10 shrink-0 rounded-2xl bg-cover bg-center border ${isMe ? 'border-[#FF007F]/30' : 'border-[#00FFFF]/30'} bg-[#1C2541] flex items-center justify-center font-bold text-white uppercase cursor-pointer hover:border-white transition-colors`}
                                        style={{ backgroundImage: msg.senderAvatar ? `url(${msg.senderAvatar})` : 'none' }}
                                        onDoubleClick={() => {
                                            if (!isMe) {
                                                const ou = onlineUsers.find(u => u.id === msg.senderId);
                                                if (ou) handleUserDoubleClick(ou);
                                            }
                                        }}
                                        title={!isMe ? "Çift tıklayarak özel sohbete geçin" : undefined}
                                    >
                                        {!msg.senderAvatar && msg.senderName.substring(0, 2)}
                                    </div>
                                    <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} gap-1 w-full max-w-[85%] md:max-w-md`}>
                                        <div className={`flex ${isMe ? 'flex-row-reverse' : 'flex-row'} items-center gap-2 px-1`}>
                                            <span
                                                className={`text-xs font-bold ${isMe ? 'text-[#FF007F]' : 'text-[#00FFFF] hover:underline cursor-pointer'}`}
                                                onDoubleClick={() => {
                                                    if (!isMe) {
                                                        const ou = onlineUsers.find(u => u.id === msg.senderId);
                                                        if (ou) handleUserDoubleClick(ou);
                                                    }
                                                }}
                                                title={!isMe ? "Çift tıklayarak özel sohbete geçin" : undefined}
                                            >
                                                {msg.senderName}
                                            </span>
                                            <span className="text-[9px] text-slate-500">{msg.timestamp}</span>
                                        </div>
                                        <div className={`${isMe ? 'bg-[#FF007F] text-white rounded-tr-none shadow-[0_0_15px_rgba(255,0,127,0.2)]' : 'glass-panel-chat text-slate-100 rounded-tl-none shadow-md'} rounded-2xl px-4 py-2.5 text-xs leading-relaxed`}>
                                            {msg.imageUrl ? (
                                                <div className="flex flex-col items-center gap-2">
                                                    <span className="text-[10px] text-white/70 italic opacity-80 border-b border-white/20 pb-1 w-full text-center">
                                                        ⚠️ Sayfa yenilendiğinde silinir
                                                    </span>
                                                    <img
                                                        src={msg.imageUrl}
                                                        alt="Ephemeral Shared"
                                                        className="w-48 h-auto rounded-lg mt-1 cursor-zoom-in hover:opacity-90 transition-opacity neon-border-cyan bg-black/40"
                                                        onClick={() => setLightboxImage(msg.imageUrl!)}
                                                    />
                                                </div>
                                            ) : msg.audioUrl ? (
                                                <div className="flex flex-col items-start gap-1">
                                                    <span className="text-[10px] text-white/70 italic opacity-80">
                                                        ⚠️ Sesli Mesaj (Anlık)
                                                    </span>
                                                    <audio
                                                        controls
                                                        src={msg.audioUrl}
                                                        className="h-10 mt-1 neon-border-cyan rounded-full shadow-lg"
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
                            <div className="flex items-start gap-3 md:gap-4 animate-pulse">
                                <div className="h-10 w-10 shrink-0 rounded-2xl bg-[#0a0b1e] border border-[#FF007F]/50 flex items-center justify-center text-[#FF007F] shadow-[0_0_15px_rgba(255,0,127,0.3)] text-xl">
                                    🤖
                                </div>
                                <div className="flex items-center bg-[#1C2541]/70 px-4 py-3 rounded-2xl rounded-tl-none border border-white/5">
                                    <span className="flex gap-1">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF007F] animate-bounce"></span>
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF007F] animate-bounce" style={{ animationDelay: '150ms' }}></span>
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF007F] animate-bounce" style={{ animationDelay: '300ms' }}></span>
                                    </span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Chat Input Section */}
                    <div className="p-4 md:p-6 bg-[#0B132B]/80 backdrop-blur-md">
                        <form onSubmit={handleSendMessage} className="glass-panel-chat neon-border-pink relative flex items-center gap-2 rounded-2xl p-1.5 pr-1.5 focus-within:ring-1 focus-within:ring-[#FF007F]/50 transition-all bg-[#1C2541]">

                            {/* Hidden File Input */}
                            <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                ref={fileInputRef}
                                onChange={handleImageSelect}
                            />

                            {/* Attachment Button */}
                            {activeRoom.type === 'private' && (
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${isRecording ? 'hidden' : 'text-slate-400 hover:text-[#39FF14]'}`}
                                    title="Anlık Görsel Paylaş (DB'ye kaydedilmez)"
                                >
                                    <ImageIcon size={20} />
                                </button>
                            )}

                            {/* Audio Recording Button */}
                            {activeRoom.type === 'private' && (
                                isRecording ? (
                                    <button
                                        type="button"
                                        onClick={stopRecording}
                                        className="flex h-10 px-3 items-center justify-center gap-2 rounded-xl bg-red-500/20 text-red-500 border border-red-500/50 hover:bg-red-500/40 transition-colors"
                                        title="Kaydı Durdur ve Gönder"
                                    >
                                        <Square size={16} className="fill-current animate-pulse" />
                                        <span className="text-xs font-bold w-12 text-center">{recordingTime}s / 15s</span>
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={startRecording}
                                        className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:text-[#FF007F] transition-colors"
                                        title="Anlık Ses Gönder (15s limit)"
                                    >
                                        <Mic size={20} />
                                    </button>
                                )
                            )}

                            {!isRecording && (
                                <input
                                    className="flex-1 border-none bg-transparent py-2.5 px-2 text-[14px] text-white placeholder:text-white/30 focus:ring-0 outline-none"
                                    placeholder={activeRoom.type === 'public' ? "Workigom AI'ı çağırmak için @workigom yazın..." : "Gizli mesaj yazın..."}
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                />
                            )}

                            <button
                                type="submit"
                                disabled={(!newMessage.trim() && !isRecording) || isRecording}
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF007F] text-white shadow-[0_0_15px_rgba(255,0,127,0.4)] transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed">
                                <Send size={18} className="translate-x-0.5" />
                            </button>
                        </form>
                    </div>
                </section>

                {/* Mobile Overlay */}
                {isSidebarOpen && (
                    <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden animate-in fade-in" onClick={() => setIsSidebarOpen(false)}></div>
                )}

                {/* Sidebar: User List */}
                <aside
                    className={`fixed inset-y-0 right-0 z-50 w-64 lg:w-72 flex flex-col border-l border-white/10 bg-[#1C2541] shadow-[-20px_0_50px_rgba(0,0,0,0.5)] transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'} md:relative md:translate-x-0 md:bg-[#1C2541]/30 md:shadow-none`}
                >
                    <div className="flex h-14 items-center justify-between border-b border-white/10 px-6 shrink-0 bg-[#0B132B]/50">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-[#39FF14] shadow-[0_0_8px_#39FF14] animate-pulse"></span>
                            Online — {onlineUsers.length}
                        </h3>
                        <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-slate-400 hover:text-white transition-colors">
                            <X size={20} />
                        </button>
                    </div>
                    <div className="chat-scrollbar flex-1 overflow-y-auto p-4 space-y-6">

                        {/* Bot Group */}
                        <div>
                            <p className="mb-3 px-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">Droids</p>
                            <div className="space-y-1">
                                <div className="group flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-white/5 cursor-pointer"
                                    onClick={() => { setActiveRoom(GLOBAL_ROOM); setIsSidebarOpen(false); }}>
                                    <div className="relative">
                                        <div className="h-10 w-10 rounded-xl bg-[#0a0b1e] border border-[#FF007F]/30 flex items-center justify-center text-xl">
                                            🤖
                                        </div>
                                        <div className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-[#1C2541] bg-[#39FF14]"></div>
                                    </div>
                                    <div className="flex flex-col">
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-xs font-semibold text-[#FF007F]">Workigom AI</span>
                                        </div>
                                        <span className="text-[9px] text-slate-400">Global Kanal</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Users Group */}
                        <div>
                            <p className="mb-3 px-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">Citizens (Özel Oda İçin Çift Tıkla)</p>
                            <div className="space-y-1">
                                {onlineUsers.map(ou => (
                                    <div
                                        key={ou.id}
                                        className="group flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-white/5 cursor-pointer opacity-90 hover:opacity-100"
                                        onDoubleClick={() => { handleUserDoubleClick(ou); setIsSidebarOpen(false); }}
                                        title={ou.id !== user?.id ? "Çift tıklayarak özel sohbete geçin" : "Kendinize mesaj gönderemezsiniz"}
                                    >
                                        <div className="relative">
                                            <div
                                                className="h-10 w-10 rounded-xl bg-cover bg-center border border-white/10 bg-[#1C2541] flex items-center justify-center font-bold text-slate-300 uppercase"
                                                style={{ backgroundImage: ou.avatar ? `url(${ou.avatar})` : 'none' }}>
                                                {!ou.avatar && ou.name.substring(0, 2)}
                                            </div>
                                            <div className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-[#1C2541] bg-[#39FF14]"></div>
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-xs font-semibold text-slate-200">{ou.id === user?.id ? (ou.name + ' (Siz)') : ou.name}</span>
                                            <span className="text-[9px] text-slate-500">Online</span>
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
