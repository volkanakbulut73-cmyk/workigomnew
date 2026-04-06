import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowRightLeft, Landmark, Activity, CreditCard, Gift, Send, Trophy, ChevronRight, Zap, QrCode } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Counter component for animated stats
const AnimatedCounter = ({ value, prefix = "", suffix = "" }: { value: number, prefix?: string, suffix?: string }) => {
    const [count, setCount] = useState(0);

    useEffect(() => {
        let start = 0;
        const end = value;
        const duration = 2000;
        const increment = end / (duration / 16);

        const timer = setInterval(() => {
            start += increment;
            if (start > end) {
                setCount(end);
                clearInterval(timer);
            } else {
                setCount(start);
            }
        }, 16);

        return () => clearInterval(timer);
    }, [value]);

    return <span>{prefix}{count.toLocaleString('tr-TR', { maximumFractionDigits: 0 })}{suffix}</span>;
};

const mockLiveTransactions = [
    { id: 1, type: "market", title: "Market Alışverişi", amount: "₺450.00", status: "TAMAMLANDI", icon: CreditCard, color: "orange" },
    { id: 2, type: "group", title: "Restoran Ödemesi", amount: "₺120.00", status: "BEKLEMEDE", icon: Gift, color: "pink" },
    { id: 3, type: "transfer", title: "Nakit Çekim", amount: "₺1,200.00", status: "TAMAMLANDI", icon: Send, color: "blue" },
    { id: 4, type: "qr", title: "QR Kasa İşlemi", amount: "₺85.50", status: "TAMAMLANDI", icon: QrCode, color: "cyan" }
];

const Home = () => {
    // Simulate live feed by popping top item out and pushing a new one every few seconds
    const [transactions, setTransactions] = useState(mockLiveTransactions);
    
    useEffect(() => {
        const interval = setInterval(() => {
            setTransactions(prev => {
                const newTx = { ...mockLiveTransactions[Math.floor(Math.random() * mockLiveTransactions.length)], id: Date.now() };
                return [newTx, ...prev.slice(0, 3)];
            });
        }, 8000);
        return () => clearInterval(interval);
    }, []);

    // Banner Carousel logic
    const [currentSlide, setCurrentSlide] = useState(0);
    const banners = [
        { 
            id: 1, 
            image: '/ban1.png', 
            badge: 'Canlı İşlem Ağı', 
            title: 'Hızlı ve Güvenli QR Takas', 
            highlight: 'QR Takas',
            desc: 'Sistem sürekli aktif. Saniyeler içinde eşleş, hesabını öde ve anında kazanmaya başla.' 
        },
        { 
            id: 2, 
            image: '/ban2.png', 
            badge: 'Siber Güvenlik', 
            title: 'Sıfır Hata ve Maksimum Güvenlik', 
            highlight: 'Sıfır Hata',
            desc: 'Tüm işlemleriniz blok zinciri düzeyinde güvenli ağlar ve anlık moderasyon ile korunmaktadır.' 
        },
        { 
            id: 3, 
            image: '/ban3.png', 
            badge: 'Global P2P Paylaşım', 
            title: 'Dünya Çapında Topluluk Gücü', 
            highlight: 'Topluluk Gücü',
            desc: 'Binlerce kullanıcı ile anında eşleşin, tasarruf edin ve topluluk ödüllerini toplayın.' 
        }
    ];

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % banners.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="w-full flex flex-col gap-4 md:gap-5 animate-in fade-in duration-700 min-h-screen relative">
            
            {/* Animated Background Layers */}
            <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#39ff14]/10 rounded-full blur-[120px] motion-safe:animate-blob"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/10 rounded-full blur-[120px] motion-safe:animate-blob motion-safe:animation-delay-2000"></div>
                <div className="absolute top-[40%] left-[60%] w-[30%] h-[30%] bg-cyan-500/10 rounded-full blur-[120px] motion-safe:animate-blob motion-safe:animation-delay-4000"></div>
            </div>

            {/* CYBERPUNK HERO CAROUSEL */}
            <section className="relative w-full rounded-[20px] md:rounded-[24px] overflow-hidden shadow-[0_0_40px_rgba(57,255,20,0.1)] flex flex-col justify-center min-h-[160px] md:min-h-[220px] group border border-[#39ff14]/20 bg-[#0a0b1e]">
                
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentSlide}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        className="absolute inset-0 w-full h-full"
                    >
                        {/* Background Image / Render with Overlay */}
                        <div 
                            className="absolute inset-0 w-full h-full bg-cover bg-center transition-transform duration-7000 scale-105 group-hover:scale-100"
                            style={{ backgroundImage: `url(${banners[currentSlide].image})` }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0b1e] via-[#0a0b1e]/70 to-transparent z-10 transition-opacity duration-500"></div>
                        
                        {/* Scanning beam for first slide or all? We can keep it fixed outside of carousel too */}
                    </motion.div>
                </AnimatePresence>

                {/* Hero Content Overlay (Slides with the image) */}
                <div className="relative z-20 w-full max-w-2xl h-full flex flex-col justify-center p-5 md:p-7 lg:p-10">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={`content-${currentSlide}`}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                        >
                            <div className="inline-flex items-center gap-1.5 self-start bg-[#39ff14]/10 backdrop-blur-xl px-3 py-1 rounded-full text-[9px] md:text-[10px] font-bold text-[#39ff14] uppercase tracking-widest mb-3 border border-[#39ff14]/30 shadow-[0_0_15px_rgba(57,255,20,0.2)]">
                                <Zap size={12} className="motion-safe:animate-pulse" />
                                {banners[currentSlide].badge}
                            </div>
                            <h2 className="text-2xl md:text-3xl lg:text-4xl font-black text-white mb-2 tracking-tighter leading-[1.1] drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
                                {banners[currentSlide].title.split(banners[currentSlide].highlight)[0]}
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#39ff14] to-cyan-400 drop-shadow-[0_0_20px_rgba(57,255,20,0.4)]">
                                    {banners[currentSlide].highlight}
                                </span>
                                {banners[currentSlide].title.split(banners[currentSlide].highlight)[1]}
                            </h2>
                            <p className="text-slate-200 text-xs md:text-sm mb-4 max-w-sm md:max-w-md font-medium tracking-wide opacity-90">
                                {banners[currentSlide].desc}
                            </p>
                        </motion.div>
                    </AnimatePresence>

                    <button className="self-start relative group/btn overflow-hidden rounded-lg">
                        <div className="absolute inset-0 bg-gradient-to-r from-[#39ff14] to-cyan-400 group-hover/btn:scale-105 transition-transform duration-300"></div>
                        <div className="relative bg-transparent hover:bg-[#0a0b1e]/10 text-[#0a0b1e] hover:text-white px-6 py-2.5 flex items-center gap-2 font-black text-sm transition-all shadow-[0_0_20px_rgba(57,255,20,0.5)]">
                            Tüm İşlemleri Keşfet
                            <ArrowRight size={16} className="group-hover/btn:translate-x-1 group-hover/btn:scale-110 transition-transform" />
                        </div>
                    </button>
                    
                    {/* Slide Indicators */}
                    <div className="absolute bottom-5 right-8 flex gap-2">
                        {banners.map((_, i) => (
                            <button 
                                key={i}
                                onClick={() => setCurrentSlide(i)}
                                className={`h-1 rounded-full transition-all duration-500 ${currentSlide === i ? 'w-8 bg-[#39ff14]' : 'w-2 bg-white/20'}`}
                            />
                        ))}
                    </div>
                </div>

                {/* Decorative Laser for that Cyber vibe */}
                <div className="absolute right-0 top-0 w-[50%] h-full hidden md:flex items-center justify-center pointer-events-none opacity-40">
                    <QrCode size={140} className="text-[#39ff14]/10 absolute rotate-12" />
                    <div className="w-1 h-full bg-[#39ff14]/10 shadow-[0_0_50px_rgba(57,255,20,0.2)] animate-pulse" />
                </div>
            </section>

            {/* STATS GRID - NEON GAUGE */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4 z-10 relative">
                {/* Card 1 */}
                <div className="bg-[#16172d]/80 backdrop-blur-xl border border-[#39ff14]/20 p-4 rounded-[18px] shadow-sm relative overflow-hidden group hover:shadow-[0_8px_30px_rgba(57,255,20,0.2)] hover:-translate-y-1 transition-all duration-300 max-h-[130px]">
                    <div className="absolute top-[-50%] right-[-10%] w-32 h-32 bg-[#39ff14]/10 rounded-full blur-[40px] group-hover:bg-[#39ff14]/20 transition-colors"></div>
                    <div className="flex justify-between items-start mb-2 relative z-10">
                        <div className="w-9 h-9 rounded-xl bg-[#0a0b1e] border border-[#39ff14]/30 shadow-[0_0_15px_rgba(57,255,20,0.2)] flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Landmark className="text-[#39ff14]" size={18} />
                        </div>
                        <div className="flex items-center gap-1 bg-[#39ff14]/10 px-1.5 py-0.5 rounded-md border border-[#39ff14]/20">
                            <div className="w-1 h-1 rounded-full bg-[#39ff14] motion-safe:animate-pulse"></div>
                            <span className="text-[#39ff14] text-[8px] font-black uppercase tracking-wider">Canlı Data</span>
                        </div>
                    </div>
                    <div className="relative z-10">
                        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-0.5">Toplam Tasarruf</p>
                        <div className="flex items-baseline gap-1">
                            <span className="text-xl font-black text-white tracking-tighter drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]">
                                <AnimatedCounter value={1450} prefix="₺" />
                            </span>
                        </div>
                    </div>
                </div>

                {/* Card 2 */}
                <div className="bg-[#16172d]/80 backdrop-blur-xl border border-indigo-500/20 p-4 rounded-[18px] shadow-sm relative overflow-hidden group hover:shadow-[0_8px_30px_rgba(99,102,241,0.2)] hover:-translate-y-1 transition-all duration-300 max-h-[130px]">
                    <div className="absolute top-[-50%] right-[-10%] w-32 h-32 bg-indigo-500/10 rounded-full blur-[40px] group-hover:bg-indigo-500/20 transition-colors"></div>
                    <div className="flex justify-between items-start mb-2 relative z-10">
                        <div className="w-9 h-9 rounded-xl bg-[#0a0b1e] border border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.2)] flex items-center justify-center group-hover:scale-110 transition-transform">
                            <ArrowRightLeft className="text-indigo-400" size={18} />
                        </div>
                        <div className="flex items-center gap-1 bg-indigo-500/10 px-1.5 py-0.5 rounded-md border border-indigo-500/20">
                            <div className="w-1 h-1 rounded-full bg-indigo-400 motion-safe:animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                            <span className="text-indigo-400 text-[8px] font-black uppercase tracking-wider">Senkronize</span>
                        </div>
                    </div>
                    <div className="relative z-10">
                        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-0.5">Toplam İşlem</p>
                        <div className="flex items-baseline gap-1">
                            <span className="text-xl font-black text-white tracking-tighter drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]">
                                <AnimatedCounter value={42} /> 
                            </span>
                            <span className="text-xs font-bold text-slate-500">Adet</span>
                        </div>
                    </div>
                </div>

                {/* Card 3 */}
                <div className="bg-[#16172d]/80 backdrop-blur-xl border border-cyan-400/20 p-4 rounded-[18px] shadow-sm relative overflow-hidden group hover:shadow-[0_8px_30px_rgba(34,211,238,0.2)] hover:-translate-y-1 transition-all duration-300 max-h-[130px]">
                    <div className="absolute top-[-50%] right-[-10%] w-32 h-32 bg-cyan-400/10 rounded-full blur-[40px] group-hover:bg-cyan-400/20 transition-colors"></div>
                    <div className="flex justify-between items-start mb-2 relative z-10">
                        <div className="w-9 h-9 rounded-xl bg-[#0a0b1e] border border-cyan-400/30 shadow-[0_0_15px_rgba(34,211,238,0.2)] flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Activity className="text-cyan-400" size={18} />
                        </div>
                        <div className="flex items-center gap-1 bg-cyan-400/10 px-1.5 py-0.5 rounded-md border border-cyan-400/20">
                            <div className="w-1 h-1 rounded-full bg-cyan-400 motion-safe:animate-pulse" style={{ animationDelay: '1s' }}></div>
                            <span className="text-cyan-400 text-[8px] font-black uppercase tracking-wider">Aktif Mod</span>
                        </div>
                    </div>
                    <div className="relative z-10">
                        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-0.5">Katkı Payı</p>
                        <div className="flex items-baseline gap-1">
                            <span className="text-xl font-black text-white tracking-tighter drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]">
                                <AnimatedCounter value={340} prefix="₺" />
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* LIVE FEED & LEADERBOARD GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 md:gap-4 mt-1 relative z-10">
                {/* Canlı Akış (Live Feed) */}
                <section className="lg:col-span-2 flex flex-col gap-4">
                    <div className="flex items-center justify-between px-2">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-red-500 motion-safe:animate-pulse shadow-[0_0_8px_red]"></div>
                            <h3 className="font-black text-lg md:text-xl text-white tracking-tight">Canlı Akış</h3>
                        </div>
                        <Link to="/app/market" className="text-xs font-black text-[#39ff14] hover:text-white uppercase tracking-widest transition-colors flex items-center gap-1">
                            Tümünü Gör <ChevronRight size={14} />
                        </Link>
                    </div>

                    <div className="bg-[#16172d]/60 backdrop-blur-md border border-[#39ff14]/10 rounded-[24px] overflow-hidden shadow-[0_4px_24px_rgba(0,0,0,0.2)]">
                        <div className="hidden md:grid grid-cols-4 gap-4 p-5 py-4 border-b border-[#39ff14]/10 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                            <div className="col-span-1">İşlem Başlığı</div>
                            <div className="col-span-1">Ağ Zamanı</div>
                            <div className="col-span-1 text-right">Miktar</div>
                            <div className="col-span-1 text-right">Durum</div>
                        </div>

                        <div className="flex flex-col relative overflow-hidden min-h-[240px]">
                            {transactions.map((tx, idx) => (
                                <div 
                                    key={tx.id} 
                                    className="p-5 flex flex-col md:grid md:grid-cols-4 md:gap-4 md:items-center hover:bg-[#39ff14]/5 transition-all duration-500 border-b border-white/5 animate-in slide-in-from-top-4 fade-in hover:translate-x-1"
                                    style={{ animationFillMode: 'both' }}
                                >
                                    <div className="flex items-center gap-3 col-span-1 mb-2 md:mb-0">
                                        <div className={`w-10 h-10 rounded-xl bg-${tx.color}-500/10 border border-${tx.color}-500/30 flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(var(--color-${tx.color}-500),0.2)]`}>
                                            <tx.icon className={`text-${tx.color}-400`} size={18} />
                                        </div>
                                        <div>
                                            <p className="font-bold text-sm text-white tracking-tight">{tx.title}</p>
                                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Ağ Onayı</p>
                                        </div>
                                    </div>
                                    <div className="hidden md:flex items-center text-slate-400 text-xs font-bold col-span-1">
                                        {idx === 0 ? "Şimdi" : `${idx * 8} sn. önce`}
                                    </div>
                                    <div className="hidden md:block col-span-1 text-right">
                                        <span className="font-black text-white text-base font-display tracking-tight drop-shadow-md">{tx.amount}</span>
                                    </div>
                                    <div className="text-right flex justify-between md:justify-end items-center col-span-1 mt-2 md:mt-0">
                                        <span className="md:hidden font-black text-white font-display">{tx.amount}</span>
                                        <span className={`inline-flex items-center gap-1.5 bg-${tx.status === 'TAMAMLANDI' ? '[#39ff14]' : 'yellow-500'}/10 text-${tx.status === 'TAMAMLANDI' ? '[#39ff14]' : 'yellow-500'} text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border border-${tx.status === 'TAMAMLANDI' ? '[#39ff14]' : 'yellow-500'}/30 shadow-[0_0_10px_rgba(${tx.status === 'TAMAMLANDI' ? '57,255,20' : '234,179,8'},0.2)]`}>
                                            <div className={`w-1.5 h-1.5 rounded-full bg-current ${tx.status === 'BEKLEMEDE' ? 'motion-safe:animate-pulse' : ''}`}></div>
                                            {tx.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Liderlik Tablosu (Leaderboard) */}
                <section className="lg:col-span-1 flex flex-col gap-4">
                    <div className="flex items-center justify-between px-2">
                        <h3 className="font-black text-lg md:text-xl text-white tracking-tight">Sıralama</h3>
                        <div className="w-6 h-6 rounded-full border border-white/10 bg-white/5 flex items-center justify-center text-slate-400 hover:text-[#39ff14] hover:border-[#39ff14]/30 cursor-pointer transition-colors shadow-sm">
                            <span className="text-[10px] font-black">i</span>
                        </div>
                    </div>

                    <div className="bg-[#16172d]/60 backdrop-blur-md border border-white/10 rounded-[20px] p-4 shadow-[0_4px_24px_rgba(0,0,0,0.2)] flex flex-col gap-3 h-[300px]">
                        
                        {/* Rank 1 - Golden Glow Bounce */}
                        <div className="flex items-center gap-3 relative p-3 rounded-2xl bg-gradient-to-r from-yellow-500/10 to-transparent border border-yellow-500/30 shadow-[0_0_20px_rgba(234,179,8,0.15)] group motion-safe:hover:-translate-y-1 transition-transform">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-300 to-yellow-600 p-[2px] shadow-[0_0_15px_rgba(234,179,8,0.5)] motion-safe:animate-bounce" style={{ animationDuration: '3s' }}>
                                <img alt="Ahmet Yilmaz" src="https://ui-avatars.com/api/?name=Ahmet+Yilmaz&background=0a0b1e&color=eab308" className="w-full h-full rounded-[10px] object-cover" />
                            </div>
                            <div className="absolute -top-2 -left-2 w-6 h-6 bg-yellow-400 text-[#0a0b1e] font-black text-sm rounded-full border-2 border-[#0a0b1e] flex items-center justify-center shadow-[0_0_10px_rgba(234,179,8,1)] z-10">1</div>
                            <div className="flex-1 min-w-0">
                                <p className="font-black text-sm text-white leading-tight mb-1 truncate">Ahmet Yılmaz</p>
                                <div className="w-full h-1.5 bg-black/40 rounded-full overflow-hidden">
                                    <div className="w-[90%] h-full bg-yellow-400 rounded-full shadow-[0_0_5px_rgba(234,179,8,0.8)] border-r border-white/50"></div>
                                </div>
                                <p className="text-[10px] text-yellow-400 font-bold mt-1 tracking-wider uppercase">12.4k Puan</p>
                            </div>
                            <Trophy size={20} className="text-yellow-400 fill-yellow-400 drop-shadow-[0_0_8px_rgba(234,179,8,0.8)]" />
                        </div>

                        {/* Rank 2 */}
                        <div className="flex items-center gap-3 relative px-2 group hover:bg-white/5 rounded-xl transition-colors py-1">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-300 to-slate-500 p-[1px] shadow-sm">
                                <img alt="Selin Demir" src="https://ui-avatars.com/api/?name=Selin+Demir&background=1e293b&color=fff" className="w-full h-full rounded-[11px] object-cover" />
                            </div>
                            <div className="absolute -top-1 -left-1 w-5 h-5 bg-slate-300 text-[#0a0b1e] font-black text-xs rounded-full border border-[#0a0b1e] flex items-center justify-center">2</div>
                            <div className="flex-1">
                                <p className="font-bold text-sm text-white leading-tight mb-0.5">Selin Demir</p>
                                <p className="text-[10px] text-slate-400 font-bold tracking-wider uppercase">10.1k Puan</p>
                            </div>
                        </div>

                        {/* Rank 3 */}
                        <div className="flex items-center gap-3 relative px-2 group hover:bg-white/5 rounded-xl transition-colors py-1">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-orange-700 p-[1px] shadow-sm">
                                <img alt="Caner Sahin" src="https://ui-avatars.com/api/?name=Caner+Sahin&background=431407&color=fdba74" className="w-full h-full rounded-[11px] object-cover" />
                            </div>
                            <div className="absolute -top-1 -left-1 w-5 h-5 bg-orange-500 text-[#0a0b1e] font-black text-xs rounded-full border border-[#0a0b1e] flex items-center justify-center">3</div>
                            <div className="flex-1">
                                <p className="font-bold text-sm text-white leading-tight mb-0.5">Caner Şahin</p>
                                <p className="text-[10px] text-slate-400 font-bold tracking-wider uppercase">8.9k Puan</p>
                            </div>
                        </div>

                        <button className="w-full mt-auto bg-transparent border border-[#39ff14]/20 hover:border-[#39ff14]/60 hover:bg-[#39ff14]/5 py-3.5 rounded-2xl text-[10px] md:text-xs font-black text-[#39ff14] transition-all uppercase tracking-[0.2em] relative overflow-hidden group/btn shadow-[inset_0_0_20px_rgba(57,255,20,0.05)]">
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#39ff14]/10 to-transparent -translate-x-[100%] group-hover/btn:animate-shimmer"></div>
                            Tüm Liderlik Tablosu
                        </button>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default Home;
