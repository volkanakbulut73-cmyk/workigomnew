import { Outlet, NavLink, Link, useLocation } from 'react-router-dom';
import { Home, Receipt, Store, MessageSquare, User, Plus, Bell, LogOut, MessageCircle, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

import { useNotifications } from '../hooks/useNotifications';

const Layout = () => {
    const { profile, signOut } = useAuth();
    const location = useLocation();
    const { unreadCount, setUnreadCount, unreadMessageCount, setUnreadMessageCount } = useNotifications();

    const totalInboxCount = unreadMessageCount + unreadCount;

    const handleMessagesClick = () => {
        setUnreadCount(0);
        setUnreadMessageCount(0);
    };

    const isTaleplerActive = location.pathname.includes('/app/talepler');
    const isMuhabbetActive = location.pathname.includes('/app/muhabbet');

    const navItems = [
        { to: '/app', icon: Home, label: 'Ana Sayfa', end: true },
        { to: '/app/talepler', icon: Receipt, label: 'Talepler' },
        { to: '/app/market', icon: Store, label: 'Market' },
        { to: '/app/messages', icon: MessageSquare, label: 'Mesajlarım' },
        { to: '/app/muhabbet', icon: MessageCircle, label: 'Muhabbet' },
        { to: '/app/profile', icon: User, label: 'Profil' },
    ];

    return (
        <div className="flex h-[100dvh] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900 via-[#070B1F] to-black text-[#FFFFFF] font-sans overflow-hidden">
            {/* Desktop Sidebar */}
            <aside className="hidden md:flex flex-col w-[280px] bg-white/5 backdrop-blur-md border border-white/10 z-50 shadow-[0_0_15px_rgba(77,124,255,0.15)] relative">
                <div className="flex flex-col items-center justify-center py-8">
                    {/* Placeholder for real logo - using text for now to ensure clean look */}
                    <div className="text-2xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-[#4D7CFF] to-[#7A5CFF] flex items-center gap-2">
                        <Zap className="text-[#00FF88]" fill="#00FF88" />
                        WORKIGOM
                    </div>
                </div>

                <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.end}
                            onClick={item.label === 'Mesajlarım' ? handleMessagesClick : undefined}
                            className={({ isActive }) =>
                                `flex items-center justify-between px-4 py-3 rounded-xl text-[15px] font-medium transition-all duration-300 ${isActive
                                    ? 'bg-gradient-to-r from-[#4D7CFF]/20 to-[#7A5CFF]/10 text-white border border-white/10 shadow-[0_0_15px_rgba(77,124,255,0.15)]'
                                    : 'text-[#A9B2D0] hover:text-white hover:bg-white/5'
                                }`
                            }
                        >
                            <div className="flex items-center">
                                <item.icon className={`w-[22px] h-[22px] mr-3 ${location.pathname === item.to ? 'text-[#4D7CFF]' : ''}`} />
                                {item.label}
                            </div>
                            {item.label === 'Mesajlarım' && totalInboxCount > 0 && (
                                <span className="min-w-[22px] h-[22px] px-1.5 bg-[#4D7CFF] text-white text-[11px] font-bold rounded-full flex items-center justify-center shadow-[0_0_10px_rgba(77,124,255,0.5)]">
                                    <span>{totalInboxCount > 9 ? '9+' : totalInboxCount}</span>
                                </span>
                            )}
                        </NavLink>
                    ))}
                </nav>

                {/* Premium User Card at bottom of sidebar */}
                <div className="p-4 mt-auto">
                    <div className="glass rounded-2xl p-4 relative group overflow-hidden">
                        {/* Decorative background glow */}
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#7A5CFF] rounded-full blur-[50px] opacity-20 pointer-events-none"></div>
                        
                        <div className="flex justify-between items-center mb-4 gap-3 relative z-10">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#4D7CFF] to-[#00FF88] p-[2px]">
                                <div className="w-full h-full bg-white/5 backdrop-blur-md border border-white/10 rounded-full flex items-center justify-center">
                                    <User className="w-5 h-5 text-white/70" />
                                </div>
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-[15px] font-semibold text-white truncate leading-tight">{profile?.full_name || 'Kullanıcı'}</p>
                                <p className="text-[12px] text-[#00FF88] font-medium tracking-wide">Level 42</p>
                            </div>
                            <button onClick={signOut} className="w-8 h-8 rounded-lg bg-white/5 hover:bg-red-500/20 text-[#A9B2D0] hover:text-red-400 flex items-center justify-center transition-all duration-300" title="Çıkış Yap">
                                <LogOut size={16} />
                            </button>
                        </div>
                        
                        <div className="relative z-10">
                            <div className="flex justify-between items-center mb-1.5">
                                <span className="text-[11px] text-[#A9B2D0] font-medium tracking-wide">XP Progress</span>
                                <span className="text-[11px] text-white font-medium">8,450 / 10K</span>
                            </div>
                            <div className="w-full h-1.5 bg-black/40 rounded-full overflow-hidden backdrop-blur-sm">
                                <div className="w-[84.5%] h-full bg-gradient-to-r from-[#4D7CFF] to-[#00FF88] rounded-full shadow-[0_0_10px_rgba(0,255,136,0.5)]"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className={`flex-1 flex flex-col h-full relative ${isMuhabbetActive ? 'overflow-hidden' : 'overflow-y-auto'} bg-transparent`}>
                
                {/* Mobile Topbar */}
                <header className="md:hidden flex h-[70px] items-center justify-between px-5 sticky top-0 bg-white/5 backdrop-blur-md z-40 border border-white/10 shrink-0">
                    <div className="text-xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-[#4D7CFF] to-[#7A5CFF] flex items-center gap-2">
                        <Zap className="text-[#00FF88]" fill="#00FF88" size={20} />
                        WORKIGOM
                    </div>
                    <Link to="/app/notifications" className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[#A9B2D0] hover:text-white transition-all relative">
                        <Bell size={20} />
                        {unreadCount > 0 && (
                            <span className="absolute top-2 right-2.5 w-2 h-2 bg-[#00FF88] rounded-full shadow-[0_0_5px_rgba(0,255,136,0.8)]"></span>
                        )}
                    </Link>
                </header>

                {/* Desktop Topbar */}
                <header className="hidden md:flex h-20 items-center justify-between px-8 sticky top-0 bg-white/5 backdrop-blur-md z-40 shrink-0 border border-white/10">
                    <div className="flex-1">
                        {/* Contextual Title or Search can go here */}
                    </div>
                    <div className="flex items-center gap-4">
                        <Link to="/app/notifications" className="w-10 h-10 rounded-full glass flex items-center justify-center text-[#A9B2D0] hover:text-white transition-all duration-300 hover:scale-105 relative">
                            <Bell size={18} />
                            {unreadCount > 0 && (
                                <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-[#00FF88] rounded-full shadow-[0_0_5px_rgba(0,255,136,0.8)]"></span>
                            )}
                        </Link>
                        {isTaleplerActive && (
                            <Link to="/app/talepler/create" className="bg-gradient-to-r from-[#4D7CFF] to-[#7A5CFF] hover:from-[#5b86ff] hover:to-[#8a6eff] text-white px-5 py-2.5 rounded-xl text-[14px] font-semibold flex items-center gap-2 transition-all duration-300 shadow-[0_4px_15px_rgba(77,124,255,0.4)] hover:shadow-[0_6px_20px_rgba(77,124,255,0.6)] hover:-translate-y-0.5">
                                <Plus size={18} strokeWidth={2.5} />
                                Yeni Talep
                            </Link>
                        )}
                    </div>
                </header>

                <main className={`flex-1 w-full mx-auto flex flex-col ${isMuhabbetActive ? 'p-0 max-w-none pb-[70px] md:pb-0 h-full overflow-hidden' : 'pb-24 md:pb-8 p-4 md:px-8 max-w-[1600px]'}`}>
                    <Outlet />
                </main>

                {/* Mobile Bottom Navigation */}
                <nav className="md:hidden fixed bottom-0 left-0 right-0 h-[75px] bg-white/5 backdrop-blur-md border border-white/10 flex items-center justify-around px-2 pb-safe pt-2 z-50">
                    {[
                        { to: '/app', icon: Home, label: 'Ana Sayfa', end: true },
                        { to: '/app/talepler', icon: Receipt, label: 'Talepler' },
                        { to: '/app/market', icon: Store, label: 'Market' },
                        { to: '/app/muhabbet', icon: MessageCircle, label: 'Sohbet' },
                        { to: '/app/profile', icon: User, label: 'Profil' }
                    ].map((item) => (
                        <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `flex flex-col items-center justify-center gap-1.5 w-16 h-full transition-all duration-300 ${isActive ? 'text-white' : 'text-[#A9B2D0]'}`}>
                            {({ isActive }) => (
                                <>
                                    <div className={`relative flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-300 ${isActive ? 'bg-[#4D7CFF]/20 text-[#4D7CFF]' : ''}`}>
                                        <item.icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                                        {isActive && <div className="absolute -bottom-1 w-1 h-1 bg-[#4D7CFF] rounded-full shadow-[0_0_5px_rgba(77,124,255,0.8)]"></div>}
                                    </div>
                                    <span className="text-[10px] font-medium">{item.label}</span>
                                </>
                            )}
                        </NavLink>
                    ))}
                </nav>
            </div>
        </div>
    );
};

export default Layout;
