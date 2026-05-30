import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Diamond, MapPin, Gift, Activity, ChevronRight, TrendingUp, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import GlassCard from '../components/ui/GlassCard';
import ModernButton from '../components/ui/ModernButton';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';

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

const mockActivityFeed = [
    { id: 1, user: 'Selin D.', action: '150₺ değerinde yemek kartı paylaştı', time: 'Şimdi', type: 'premium', avatar: 'https://ui-avatars.com/api/?name=Selin+Demir&background=4D7CFF&color=fff' },
    { id: 2, user: 'Ahmet Y.', action: 'Starbucks kahve fırsatını yakaladı', time: '2 dk önce', type: 'trending', avatar: 'https://ui-avatars.com/api/?name=Ahmet+Yilmaz&background=00FF88&color=fff' },
    { id: 3, user: 'Caner Ş.', action: 'Yeni bir rozet kazandı: Erken Kuş', time: '15 dk önce', type: 'reward', avatar: 'https://ui-avatars.com/api/?name=Caner+Sahin&background=7A5CFF&color=fff' },
];

const mockTrending = [
    { id: 1, title: 'Multinet 500₺', discount: '%15 İndirim', seller: 'Mehmet K.', rating: '4.9' },
    { id: 2, title: 'Sodexo 300₺', discount: '%10 İndirim', seller: 'Ayşe T.', rating: '4.8' },
];

const Home = () => {
    const [activities, setActivities] = useState(mockActivityFeed);
    
    // Simulate live feed
    useEffect(() => {
        const interval = setInterval(() => {
            setActivities(prev => {
                const newActivity = { ...mockActivityFeed[Math.floor(Math.random() * mockActivityFeed.length)], id: Date.now(), time: 'Şimdi' };
                return [newActivity, ...prev.slice(0, 4)];
            });
        }, 8000);
        return () => clearInterval(interval);
    }, []);

    // Banner logic
    const webBanners = [
        {
            id: 1,
            title: "Sıfır Komisyon",
            highlight: "HIZLI EŞLEŞME",
            desc: "Gelişmiş algoritmamızla saniyeler içinde alıcı bulun, güvenle işlem yapın.",
            desktopImage: "/banners/desktop_1.png",
            mobileImage: "/banners/mobile_1.png"
        },
        {
            id: 2,
            title: "Premium Fırsatlar",
            highlight: "ÖZEL İNDİRİMLER",
            desc: "Sadece premium üyelere özel ekstra indirimlerle %40'a varan tasarruf edin.",
            desktopImage: "/banners/desktop_2.png",
            mobileImage: "/banners/mobile_2.png"
        },
        {
            id: 3,
            title: "Anında Nakit",
            highlight: "GÜVENLİ İŞLEM",
            desc: "Kart bakiyenizi saniyeler içinde banka hesabınıza aktarın.",
            desktopImage: "/banners/desktop_3.png",
            mobileImage: "/banners/mobile_3.png"
        }
    ];

    const [currentSlide, setCurrentSlide] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % webBanners.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [webBanners.length]);

    return (
        <div className="w-full flex flex-col gap-6 md:gap-8 animate-in fade-in duration-700 min-h-screen relative pb-8">
            
            {/* Animated Background Orbs */}
            <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden bg-[#070B1F]">
                <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-[#4D7CFF] rounded-full filter blur-[150px] opacity-30 animate-pulseSlow"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#7A5CFF] rounded-full filter blur-[150px] opacity-30 animate-pulseSlow" style={{ animationDelay: '2s' }}></div>
                <div className="absolute top-[40%] left-[40%] w-[30%] h-[30%] bg-[#00FF88] rounded-full filter blur-[120px] opacity-20 animate-pulseSlow" style={{ animationDelay: '4s' }}></div>
            </div>

            {/* HERO CAROUSEL / AD BANNER */}
            <section className="relative w-full rounded-3xl overflow-hidden glass shadow-[0_20px_50px_rgba(0,0,0,0.3)] flex flex-col justify-center min-h-[260px] md:min-h-[340px] group border border-white/10">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentSlide}
                        initial={{ opacity: 0, scale: 1.05 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="absolute inset-0 w-full h-full"
                    >
                        {/* Desktop Image */}
                        <img 
                            src={webBanners[currentSlide].desktopImage} 
                            alt={webBanners[currentSlide].title} 
                            className="hidden md:block w-full h-full object-cover object-center absolute inset-0 z-0"
                        />
                        {/* Mobile Image */}
                        <img 
                            src={webBanners[currentSlide].mobileImage} 
                            alt={webBanners[currentSlide].title} 
                            className="block md:hidden w-full h-full object-cover object-center absolute inset-0 z-0"
                        />
                        {/* Dark Gradient Overlay for Text Readability */}
                        <div className="absolute inset-0 bg-gradient-to-r from-[#070B1F]/90 via-[#070B1F]/60 to-transparent z-10"></div>
                        <div className="absolute inset-0 bg-gradient-to-t from-[#070B1F]/90 via-transparent to-transparent md:hidden z-10"></div>
                    </motion.div>
                </AnimatePresence>

                <div className="relative z-20 px-6 md:px-12 py-10 md:py-14 max-w-2xl">
                    <motion.div
                        key={`text-${currentSlide}`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2, duration: 0.5 }}
                    >
                        <Badge variant="primary" className="mb-4 inline-flex shadow-[0_0_15px_rgba(77,124,255,0.4)]">
                            <Sparkles size={12} className="mr-1" />
                            {webBanners[currentSlide].highlight}
                        </Badge>
                        <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight mb-4 leading-tight drop-shadow-[0_4px_10px_rgba(0,0,0,0.8)]">
                            {webBanners[currentSlide].title}
                        </h1>
                        <p className="text-white/90 text-sm md:text-base max-w-xl leading-relaxed font-medium drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                            {webBanners[currentSlide].desc}
                        </p>
                        <div className="mt-6">
                            <ModernButton size="lg" rightIcon={<ChevronRight size={18} />}>
                                Hemen Başla
                            </ModernButton>
                        </div>
                    </motion.div>

                    {/* Slide Indicators */}
                    <div className="absolute bottom-6 left-8 md:left-12 flex gap-2">
                        {webBanners.map((_, i) => (
                            <button 
                                key={i}
                                onClick={() => setCurrentSlide(i)}
                                className={`h-1.5 rounded-full transition-all duration-500 ${currentSlide === i ? 'w-8 bg-white shadow-[0_0_10px_rgba(255,255,255,0.5)]' : 'w-2 bg-white/30'}`}
                            />
                        ))}
                    </div>
                </div>
            </section>

            {/* QUICK STATS */}
            <section className="grid grid-cols-2 md:grid-cols-4 gap-4 z-10 relative">
                <GlassCard hoverEffect className="p-5 flex flex-col gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[#4D7CFF]/10 text-[#4D7CFF] flex items-center justify-center mb-1">
                        <TrendingUp size={20} />
                    </div>
                    <p className="text-[11px] font-bold text-[#A9B2D0] uppercase tracking-wider">Aylık Hacim</p>
                    <p className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400"><AnimatedCounter value={145000} prefix="₺" /></p>
                </GlassCard>
                <GlassCard hoverEffect className="p-5 flex flex-col gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[#00FF88]/10 text-[#00FF88] flex items-center justify-center mb-1">
                        <Activity size={20} />
                    </div>
                    <p className="text-[11px] font-bold text-[#A9B2D0] uppercase tracking-wider">Aktif İşlem</p>
                    <p className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400"><AnimatedCounter value={842} /></p>
                </GlassCard>
                <GlassCard hoverEffect className="p-5 flex flex-col gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[#7A5CFF]/10 text-[#7A5CFF] flex items-center justify-center mb-1">
                        <Gift size={20} />
                    </div>
                    <p className="text-[11px] font-bold text-[#A9B2D0] uppercase tracking-wider">Dağıtılan XP</p>
                    <p className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400"><AnimatedCounter value={25000} /></p>
                </GlassCard>
                <GlassCard hoverEffect className="p-5 flex flex-col gap-2">
                    <div className="w-10 h-10 rounded-xl bg-yellow-500/10 text-yellow-500 flex items-center justify-center mb-1">
                        <Diamond size={20} />
                    </div>
                    <p className="text-[11px] font-bold text-[#A9B2D0] uppercase tracking-wider">Premium Üye</p>
                    <p className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400"><AnimatedCounter value={124} /></p>
                </GlassCard>
            </section>

            {/* MAIN CONTENT GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-2 relative z-10">
                
                {/* Left Column (Trending & Nearby) */}
                <div className="lg:col-span-2 flex flex-col gap-6">
                    {/* Trending Opportunities */}
                    <section>
                        <div className="flex items-center justify-between mb-4 px-1">
                            <h3 className="font-bold text-xl bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400 flex items-center gap-2">
                                <Flame className="text-orange-500" size={24} />
                                🔥 Trending Fırsatlar
                            </h3>
                            <Link to="/app/market" className="text-xs font-semibold text-[#4D7CFF] hover:text-white transition-colors flex items-center">
                                Tümü <ChevronRight size={16} />
                            </Link>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {mockTrending.map(item => (
                                <GlassCard key={item.id} hoverEffect className="p-5 flex flex-col gap-3 group relative overflow-hidden">
                                    <div className="absolute -top-10 -right-10 w-32 h-32 bg-orange-500/20 rounded-full blur-[30px] group-hover:bg-orange-500/30 transition-colors"></div>
                                    <div className="flex justify-between items-start z-10">
                                        <Badge variant="warning">{item.discount}</Badge>
                                        <div className="flex items-center gap-1 text-[11px] font-bold text-[#A9B2D0]">
                                            ⭐ {item.rating}
                                        </div>
                                    </div>
                                    <h4 className="text-lg font-bold text-white z-10">{item.title}</h4>
                                    <div className="flex items-center justify-between mt-2 z-10">
                                        <div className="flex items-center gap-2">
                                            <Avatar fallback={item.seller} size="sm" />
                                            <span className="text-xs font-medium text-[#A9B2D0]">{item.seller}</span>
                                        </div>
                                        <ModernButton size="sm" variant="primary">İncele</ModernButton>
                                    </div>
                                </GlassCard>
                            ))}
                        </div>
                    </section>

                    {/* Nearby Deals (Placeholder for map/location based deals) */}
                    <section>
                        <div className="flex items-center justify-between mb-4 px-1">
                            <h3 className="font-bold text-xl bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400 flex items-center gap-2">
                                <MapPin className="text-[#00FF88]" size={24} />
                                ⚡ Yakındaki İşlemler
                            </h3>
                        </div>
                        <GlassCard className="p-8 flex flex-col items-center justify-center text-center min-h-[200px] relative overflow-hidden border-[#00FF88]/20">
                            <div className="absolute inset-0 bg-[#00FF88]/5 flex items-center justify-center">
                                <div className="w-64 h-64 border border-[#00FF88]/20 rounded-full animate-ping" style={{ animationDuration: '3s' }}></div>
                                <div className="absolute w-32 h-32 border border-[#00FF88]/40 rounded-full animate-ping" style={{ animationDuration: '2s' }}></div>
                            </div>
                            <div className="w-16 h-16 rounded-full bg-[#00FF88]/20 text-[#00FF88] flex items-center justify-center mb-4 relative z-10 shadow-[0_0_20px_rgba(0,255,136,0.3)]">
                                <MapPin size={28} />
                            </div>
                            <h4 className="text-lg font-bold text-white mb-2 relative z-10">Konum İzni Gerekli</h4>
                            <p className="text-sm text-[#A9B2D0] max-w-md relative z-10 mb-6">
                                Yakınınızdaki yemek kartı paylaşım fırsatlarını görmek için konum erişimine izin verin.
                            </p>
                            <ModernButton variant="accent" className="relative z-10">
                                Konumu Aç
                            </ModernButton>
                        </GlassCard>
                    </section>
                </div>

                {/* Right Column (Activity Feed & Rewards) */}
                <div className="lg:col-span-1 flex flex-col gap-6">
                    
                    {/* User Activity Feed */}
                    <section>
                        <div className="flex items-center justify-between mb-4 px-1">
                            <h3 className="font-bold text-xl bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400 flex items-center gap-2">
                                <Activity className="text-[#4D7CFF]" size={24} />
                                📈 Canlı Akış
                            </h3>
                        </div>
                        <GlassCard className="p-5 flex flex-col gap-4 max-h-[400px] overflow-hidden relative">
                            {/* Fade out bottom */}
                            <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-[#11182E] to-transparent z-10 pointer-events-none rounded-b-2xl"></div>
                            
                            <div className="flex flex-col gap-4 overflow-y-auto no-scrollbar pb-10">
                                <AnimatePresence>
                                    {activities.map((act) => (
                                        <motion.div 
                                            key={act.id}
                                            initial={{ opacity: 0, y: -20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.95 }}
                                            transition={{ duration: 0.4 }}
                                            className="flex items-start gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/10"
                                        >
                                            <Avatar src={act.avatar} fallback={act.user} size="md" />
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="text-sm font-bold text-white">{act.user}</span>
                                                    <span className="text-[10px] text-[#A9B2D0] font-medium">{act.time}</span>
                                                </div>
                                                <p className="text-xs text-[#A9B2D0] leading-snug">{act.action}</p>
                                            </div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>
                        </GlassCard>
                    </section>

                    {/* Rewards Center Teaser */}
                    <section>
                        <GlassCard hoverEffect variant="glow-purple" className="p-6 flex flex-col relative overflow-hidden group">
                            <div className="absolute -right-6 -top-6 w-24 h-24 bg-[#7A5CFF]/30 rounded-full blur-[20px] group-hover:scale-150 transition-transform duration-700"></div>
                            <Gift className="text-[#7A5CFF] mb-3 relative z-10" size={28} />
                            <h4 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400 mb-1 relative z-10">🎁 Ödül Merkezi</h4>
                            <p className="text-xs text-[#A9B2D0] mb-4 relative z-10">
                                Görevleri tamamla, seviye atla ve özel indirimleri kap!
                            </p>
                            <div className="w-full bg-white/5 backdrop-blur-md border border-white/10 h-2 rounded-full mb-2 overflow-hidden relative z-10">
                                <div className="bg-gradient-to-r from-[#4D7CFF] to-[#7A5CFF] w-[65%] h-full rounded-full"></div>
                            </div>
                            <p className="text-[10px] font-bold text-right text-[#7A5CFF] uppercase tracking-wider relative z-10 mb-4">
                                Seviye 5'e son 350 XP
                            </p>
                            <ModernButton variant="ghost" fullWidth className="border border-[#7A5CFF]/30 text-[#7A5CFF] hover:bg-[#7A5CFF]/10 relative z-10">
                                Görevleri Gör
                            </ModernButton>
                        </GlassCard>
                    </section>

                </div>
            </div>
        </div>
    );
};

export default Home;
