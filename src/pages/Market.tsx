import { Search, MapPin, SlidersHorizontal, Star, Plus, RefreshCw, AlertCircle, X, ChevronLeft, ChevronDown, Info, LayoutGrid, List } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SwapService } from '../lib/services';
import { useAuth } from '../context/AuthContext';
import type { SwapListing } from '../types';
import { MARKET_CITIES, getMarketDistricts } from '../data/marketLocations';
import type { MarketCity } from '../data/marketLocations';
import GlassCard from '../components/ui/GlassCard';
import ModernButton from '../components/ui/ModernButton';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import { motion, AnimatePresence } from 'framer-motion';

const CATEGORIES = ['Tümü', 'Elektronik', 'Gıda', 'Eşya'];
const LOCATIONS = ['Tüm Konumlar', ...MARKET_CITIES];

const Market = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [activeFilter, setActiveFilter] = useState('Tümü');
    const [listings, setListings] = useState<SwapListing[]>([]);
    const [loading, setLoading] = useState(true);
    const [renewingId, setRenewingId] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterOpen, setFilterOpen] = useState(false);
    const [selectedLocation, setSelectedLocation] = useState('Tüm Konumlar');
    const [selectedDistrict, setSelectedDistrict] = useState('Tüm İlçeler');
    const [locationOpen, setLocationOpen] = useState(false);
    const [districtOpen, setDistrictOpen] = useState(false);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const searchRef = useRef<HTMLInputElement>(null);
    const locationRef = useRef<HTMLDivElement>(null);

    const fetchListings = async () => {
        try {
            setLoading(true);
            const data = await SwapService.getListings();
            setListings(data as SwapListing[]);
        } catch (err) {
            console.error("Error fetching listings", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchListings(); }, []);

    // Close dropdowns
    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setFilterOpen(false); setLocationOpen(false); setDistrictOpen(false); } };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, []);

    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (locationRef.current && !locationRef.current.contains(e.target as Node)) {
                setLocationOpen(false);
                setDistrictOpen(false);
            }
        };
        if (locationOpen || districtOpen) document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, [locationOpen, districtOpen]);

    const isExpired = (item: SwapListing) => {
        if (item.status === 'expired') return true;
        if (!item.expiry_date) return false;
        return new Date(item.expiry_date) < new Date();
    };

    const handleRenew = async (e: React.MouseEvent, id: string) => {
        e.preventDefault();
        e.stopPropagation();
        try {
            setRenewingId(id);
            await SwapService.renewListing(id);
            await fetchListings();
        } catch (err) {
            console.error("Renew error:", err);
        } finally {
            setRenewingId(null);
        }
    };

    const displayListings = listings.filter(item => {
        const itemIsExpired = isExpired(item);
        if (item.status !== 'active' || itemIsExpired) return false;

        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            if (!item.title?.toLowerCase().includes(q) &&
                !item.description?.toLowerCase().includes(q) &&
                !item.listing_id?.toLowerCase().includes(q) &&
                !item.profiles?.full_name?.toLowerCase().includes(q)) return false;
        }

        if (activeFilter !== 'Tümü' && item.category !== activeFilter) return false;
        if (selectedLocation !== 'Tüm Konumlar' && item.city !== selectedLocation) return false;
        if (selectedDistrict !== 'Tüm İlçeler' && item.district !== selectedDistrict) return false;

        return true;
    });

    return (
        <div className="w-full flex flex-col animate-in fade-in duration-500 pb-12 relative">
            
            {/* System Note */}
            <div className="flex items-center gap-3 px-4 py-3 bg-[#4D7CFF]/10 border border-[#4D7CFF]/20 mb-6 rounded-2xl mx-4 lg:mx-0">
                <Info size={16} className="text-[#4D7CFF] shrink-0" />
                <p className="text-xs text-[#A9B2D0] font-medium tracking-wide">
                    Sistem Notu: Bu bölümde sadece yemek kartı bakiyesi ile alışveriş yapılabilir. P2P işlemlerde %0 komisyon.
                </p>
            </div>

            {/* Header Controls */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6 px-4 lg:px-0">
                
                {/* Search Bar */}
                <div className="relative w-full md:w-96 flex-shrink-0 group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A9B2D0] group-focus-within:text-[#4D7CFF] transition-colors" size={18} />
                    <input
                        ref={searchRef}
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="İlan, kullanıcı veya ID ara..."
                        className="w-full bg-[#11182E]/80 border border-white/10 rounded-2xl py-3.5 pl-11 pr-10 text-sm text-white placeholder:text-[#A9B2D0]/50 focus:outline-none focus:border-[#4D7CFF] focus:ring-1 focus:ring-[#4D7CFF] transition-all shadow-[0_0_15px_rgba(0,0,0,0.2)]"
                    />
                    {searchQuery && (
                        <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A9B2D0] hover:text-white transition-colors p-1 bg-white/5 rounded-full">
                            <X size={14} />
                        </button>
                    )}
                </div>

                {/* Filters and Actions */}
                <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 no-scrollbar">
                    
                    {/* View Toggle */}
                    <div className="hidden md:flex items-center bg-[#11182E]/80 border border-white/10 rounded-xl p-1 shrink-0">
                        <button onClick={() => setViewMode('grid')} className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-[#4D7CFF] text-white shadow-md' : 'text-[#A9B2D0] hover:text-white hover:bg-white/5'}`}>
                            <LayoutGrid size={16} />
                        </button>
                        <button onClick={() => setViewMode('list')} className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-[#4D7CFF] text-white shadow-md' : 'text-[#A9B2D0] hover:text-white hover:bg-white/5'}`}>
                            <List size={16} />
                        </button>
                    </div>

                    <button
                        onClick={() => setFilterOpen(!filterOpen)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all shrink-0 ${filterOpen || activeFilter !== 'Tümü'
                            ? 'bg-[#4D7CFF]/10 border-[#4D7CFF]/30 text-[#4D7CFF]'
                            : 'bg-[#11182E]/80 border-white/10 text-[#A9B2D0] hover:text-white hover:border-white/30'
                        }`}
                    >
                        <SlidersHorizontal size={16} />
                        <span className="text-sm font-bold">Filtreler</span>
                        {activeFilter !== 'Tümü' && (
                            <div className="w-2 h-2 bg-[#4D7CFF] rounded-full shadow-[0_0_8px_#4D7CFF]" />
                        )}
                    </button>

                    {/* Location Selectors */}
                    <div className="flex items-center gap-2 shrink-0" ref={locationRef}>
                        <div className="relative">
                            <button
                                onClick={() => { setLocationOpen(!locationOpen); setDistrictOpen(false); }}
                                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all ${selectedLocation !== 'Tüm Konumlar'
                                    ? 'bg-[#00FF88]/10 border-[#00FF88]/30 text-[#00FF88]'
                                    : 'bg-[#11182E]/80 border-white/10 text-[#A9B2D0] hover:text-white hover:border-white/30'
                                }`}
                            >
                                <MapPin size={16} />
                                <span className="text-sm font-bold truncate max-w-[100px]">
                                    {selectedLocation === 'Tüm Konumlar' ? 'Şehir' : selectedLocation}
                                </span>
                                <ChevronDown size={14} className="opacity-50" />
                            </button>

                            <AnimatePresence>
                                {locationOpen && (
                                    <motion.div 
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 10 }}
                                        className="absolute top-full left-0 mt-2 w-56 glass border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden"
                                    >
                                        <div className="px-4 py-3 border-b border-white/10 bg-black/20">
                                            <span className="text-[10px] text-[#A9B2D0] uppercase tracking-widest font-bold">Şehir Seçin</span>
                                        </div>
                                        <div className="max-h-[300px] overflow-y-auto custom-scrollbar p-2">
                                            {LOCATIONS.map(loc => (
                                                <button
                                                    key={loc}
                                                    onClick={() => { 
                                                        setSelectedLocation(loc); 
                                                        setSelectedDistrict('Tüm İlçeler');
                                                        setLocationOpen(false);
                                                        if (loc !== 'Tüm Konumlar') setDistrictOpen(true);
                                                    }}
                                                    className={`w-full text-left px-3 py-2.5 text-sm rounded-xl transition-all flex items-center gap-2 ${selectedLocation === loc
                                                        ? 'bg-[#00FF88]/20 text-[#00FF88] font-bold'
                                                        : 'text-[#A9B2D0] hover:bg-white/5 hover:text-white'
                                                    }`}
                                                >
                                                    {loc}
                                                </button>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {selectedLocation !== 'Tüm Konumlar' && (
                            <div className="relative animate-in fade-in slide-in-from-left-4">
                                <button
                                    onClick={() => { setDistrictOpen(!districtOpen); setLocationOpen(false); }}
                                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all ${selectedDistrict !== 'Tüm İlçeler'
                                        ? 'bg-[#00FF88]/10 border-[#00FF88]/30 text-[#00FF88]'
                                        : 'bg-[#11182E]/80 border-white/10 text-[#A9B2D0] hover:text-white hover:border-white/30'
                                    }`}
                                >
                                    <span className="text-sm font-bold truncate max-w-[100px]">
                                        {selectedDistrict === 'Tüm İlçeler' ? 'İlçe' : selectedDistrict}
                                    </span>
                                    <ChevronDown size={14} className="opacity-50" />
                                </button>

                                <AnimatePresence>
                                    {districtOpen && (
                                        <motion.div 
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 10 }}
                                            className="absolute top-full right-0 mt-2 w-56 glass border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden"
                                        >
                                            <div className="px-4 py-3 border-b border-white/10 bg-black/20">
                                                <span className="text-[10px] text-[#A9B2D0] uppercase tracking-widest font-bold">İlçe Seçin</span>
                                            </div>
                                            <div className="max-h-[300px] overflow-y-auto custom-scrollbar p-2">
                                                <button
                                                    onClick={() => { setSelectedDistrict('Tüm İlçeler'); setDistrictOpen(false); }}
                                                    className={`w-full text-left px-3 py-2.5 text-sm rounded-xl transition-all ${selectedDistrict === 'Tüm İlçeler'
                                                        ? 'bg-[#00FF88]/20 text-[#00FF88] font-bold'
                                                        : 'text-[#A9B2D0] hover:bg-white/5 hover:text-white'
                                                    }`}
                                                >
                                                    Tüm İlçeler
                                                </button>
                                                {getMarketDistricts(selectedLocation as MarketCity).map(dist => (
                                                    <button
                                                        key={dist}
                                                        onClick={() => { setSelectedDistrict(dist); setDistrictOpen(false); }}
                                                        className={`w-full text-left px-3 py-2.5 text-sm rounded-xl transition-all ${selectedDistrict === dist
                                                            ? 'bg-[#00FF88]/20 text-[#00FF88] font-bold'
                                                            : 'text-[#A9B2D0] hover:bg-white/5 hover:text-white'
                                                        }`}
                                                    >
                                                        {dist}
                                                    </button>
                                                ))}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Active Filters Summary & Actions */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6 px-4 lg:px-0">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-white">
                        <span className="text-[#4D7CFF] font-bold">{displayListings.length}</span> İlan Bulundu
                    </span>
                    {(activeFilter !== 'Tümü' || selectedLocation !== 'Tüm Konumlar') && (
                        <>
                            <span className="text-white/20 mx-1">|</span>
                            {activeFilter !== 'Tümü' && (
                                <Badge variant="primary" className="flex items-center gap-1 cursor-pointer" onClick={() => setActiveFilter('Tümü')}>
                                    {activeFilter} <X size={10} />
                                </Badge>
                            )}
                            {selectedLocation !== 'Tüm Konumlar' && (
                                <Badge variant="success" className="flex items-center gap-1 cursor-pointer" onClick={() => { setSelectedLocation('Tüm Konumlar'); setSelectedDistrict('Tüm İlçeler'); }}>
                                    <MapPin size={10} /> {selectedLocation} {selectedDistrict !== 'Tüm İlçeler' && ` / ${selectedDistrict}`} <X size={10} />
                                </Badge>
                            )}
                        </>
                    )}
                </div>

                <ModernButton onClick={() => navigate('/app/market/create')} variant="primary" leftIcon={<Plus size={18} />}>
                    İlan Oluştur
                </ModernButton>
            </div>

            {/* Filter Drawer */}
            <AnimatePresence>
                {filterOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-[#070B1F]/80 backdrop-blur-sm z-[100]"
                            onClick={() => setFilterOpen(false)}
                        />
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed top-0 right-0 h-full w-full max-w-sm glass border-l border-white/10 z-[101] shadow-[-20px_0_50px_rgba(0,0,0,0.5)] flex flex-col"
                        >
                            <div className="flex items-center justify-between px-6 py-5 border-b border-white/10 bg-black/20">
                                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                    <SlidersHorizontal size={20} className="text-[#4D7CFF]" /> Filtreler
                                </h3>
                                <button onClick={() => setFilterOpen(false)} className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-[#A9B2D0] hover:text-white hover:bg-white/10 transition-colors">
                                    <X size={18} />
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-8">
                                <div>
                                    <h4 className="text-xs font-bold text-[#A9B2D0] uppercase tracking-widest mb-4">Kategoriler</h4>
                                    <div className="flex flex-col gap-2">
                                        {CATEGORIES.map((cat) => (
                                            <button
                                                key={cat}
                                                onClick={() => { setActiveFilter(cat); setFilterOpen(false); }}
                                                className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all ${activeFilter === cat
                                                    ? 'bg-[#4D7CFF]/20 border border-[#4D7CFF]/50 text-[#4D7CFF] font-bold'
                                                    : 'bg-white/5 border border-transparent text-white hover:bg-white/10'
                                                }`}
                                            >
                                                <span>{cat}</span>
                                                {activeFilter === cat && <div className="w-2 h-2 rounded-full bg-[#4D7CFF]" />}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="p-6 border-t border-white/10 bg-black/20">
                                <ModernButton fullWidth variant="ghost" onClick={() => { setActiveFilter('Tümü'); setSelectedLocation('Tüm Konumlar'); setFilterOpen(false); }} className="text-red-400 hover:bg-red-500/10 hover:text-red-300">
                                    Filtreleri Temizle
                                </ModernButton>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Listings Grid/List */}
            <div className={`px-4 lg:px-0 ${viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' : 'flex flex-col gap-4'}`}>
                {loading ? (
                    <div className="col-span-full flex flex-col items-center justify-center py-32 gap-4">
                        <div className="w-8 h-8 border-4 border-[#4D7CFF]/30 border-t-[#4D7CFF] rounded-full animate-spin" />
                        <span className="text-sm font-medium text-[#A9B2D0] animate-pulse">Piyasa verileri yükleniyor...</span>
                    </div>
                ) : displayListings.length === 0 ? (
                    <div className="col-span-full py-32 flex flex-col items-center justify-center gap-4">
                        <div className="w-16 h-16 rounded-full glass border border-white/10 flex items-center justify-center">
                            <Search size={28} className="text-[#A9B2D0]" />
                        </div>
                        <h3 className="text-xl font-bold text-white">İlan Bulunamadı</h3>
                        <p className="text-[#A9B2D0] text-center max-w-sm">Arama kriterlerinize uygun sonuç bulunamadı. Filtreleri değiştirerek tekrar deneyebilirsiniz.</p>
                        <ModernButton variant="ghost" onClick={() => { setSearchQuery(''); setActiveFilter('Tümü'); setSelectedLocation('Tüm Konumlar'); }}>
                            Filtreleri Temizle
                        </ModernButton>
                    </div>
                ) : displayListings.map((item) => {
                    const mainPhoto = item.photo_url ? item.photo_url.split(',')[0] : null;
                    const itemIsExpired = isExpired(item);

                    if (viewMode === 'list') {
                        // LIST VIEW
                        return (
                            <GlassCard key={item.id} hoverEffect className="p-4 flex flex-col sm:flex-row gap-4 relative overflow-hidden group">
                                <Link to={`/app/market/${item.id}`} className="absolute inset-0 z-0"></Link>
                                
                                <div className={`relative w-full sm:w-48 h-32 rounded-xl overflow-hidden shrink-0 ${mainPhoto ? '' : 'bg-[#11182E]'}`}>
                                    {mainPhoto ? (
                                        <img src={mainPhoto} alt={item.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                    ) : (
                                        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#11182E] to-[#1A223E]">
                                            <span className="font-black text-4xl text-white/10">{item.title[0]}</span>
                                        </div>
                                    )}
                                    <div className="absolute top-2 left-2 z-10">
                                        <Badge variant="premium">{item.category}</Badge>
                                    </div>
                                </div>

                                <div className="flex-1 flex flex-col relative z-10 pointer-events-none">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="text-lg font-bold text-white leading-tight group-hover:text-[#4D7CFF] transition-colors line-clamp-1">{item.title}</h3>
                                        <div className="bg-[#00FF88]/10 text-[#00FF88] px-3 py-1 rounded-lg border border-[#00FF88]/20 flex items-center gap-1 shrink-0 ml-2">
                                            <span className="text-lg font-black tracking-tight">₺{Number(item.required_balance).toLocaleString('tr-TR')}</span>
                                        </div>
                                    </div>
                                    
                                    <p className="text-sm text-[#A9B2D0] line-clamp-2 mb-4">{item.description || item.title}</p>
                                    
                                    <div className="mt-auto flex items-center justify-between border-t border-white/5 pt-3">
                                        <div className="flex items-center gap-2 pointer-events-auto">
                                            <Avatar src={item.profiles?.avatar_url} fallback={item.profiles?.full_name || 'Anonim'} size="sm" />
                                            <div>
                                                <p className="text-xs font-bold text-white">{item.profiles?.full_name || 'Anonim'}</p>
                                                <div className="flex items-center gap-1 text-[10px] text-[#A9B2D0]">
                                                    <Star size={10} className="text-yellow-400 fill-yellow-400" />
                                                    {item.profiles?.rating || '5.0'} • {item.city}
                                                </div>
                                            </div>
                                        </div>
                                        <ModernButton size="sm" variant="accent" className="pointer-events-auto opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0">
                                            İncele
                                        </ModernButton>
                                    </div>
                                </div>
                            </GlassCard>
                        );
                    }

                    // GRID VIEW
                    return (
                        <GlassCard key={item.id} hoverEffect className="p-0 flex flex-col relative overflow-hidden group h-full border-transparent hover:border-[#4D7CFF]/30">
                            <Link to={`/app/market/${item.id}`} className="absolute inset-0 z-0"></Link>
                            
                            <div className={`relative aspect-[4/3] w-full overflow-hidden ${mainPhoto ? '' : 'bg-[#11182E]'}`}>
                                {mainPhoto ? (
                                    <img src={mainPhoto} alt={item.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                ) : (
                                    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#11182E] to-[#1A223E]">
                                        <span className="font-black text-5xl text-white/10">{item.title[0]}</span>
                                    </div>
                                )}
                                
                                <div className="absolute inset-0 bg-gradient-to-t from-[#070B1F] via-transparent to-transparent opacity-80" />

                                <div className="absolute top-3 left-3 z-10">
                                    <Badge variant="primary" className="backdrop-blur-md bg-black/40">{item.category}</Badge>
                                </div>

                                <div className="absolute top-3 right-3 z-10 flex items-center gap-1 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg border border-white/10">
                                    <Star size={12} className="text-yellow-400 fill-yellow-400" />
                                    <span className="text-white font-bold text-xs">{item.profiles?.rating || '5.0'}</span>
                                </div>
                            </div>

                            <div className="p-5 flex-1 flex flex-col relative z-10 pointer-events-none">
                                <h3 className="text-lg font-bold text-white leading-tight group-hover:text-[#4D7CFF] transition-colors line-clamp-1 mb-1">{item.title}</h3>
                                <p className="text-xs text-[#A9B2D0] flex items-center gap-1 mb-4">
                                    <MapPin size={12} /> {item.city} {item.district && `- ${item.district}`}
                                </p>
                                
                                <div className="mt-auto flex justify-between items-end">
                                    <div className="flex items-center gap-2 pointer-events-auto">
                                        <Avatar src={item.profiles?.avatar_url} fallback={item.profiles?.full_name || 'A'} size="sm" />
                                        <div className="flex flex-col">
                                            <span className="text-white text-xs font-bold truncate max-w-[90px]">{item.profiles?.full_name || 'Anonim'}</span>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end">
                                        <span className="text-[10px] text-[#A9B2D0] font-bold uppercase tracking-wider mb-0.5">FİYAT</span>
                                        <span className="text-xl font-black text-[#00FF88] tracking-tight">₺{Number(item.required_balance).toLocaleString('tr-TR')}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Hover Overlay Button */}
                            <div className="absolute inset-0 bg-[#070B1F]/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-20 pointer-events-none">
                                <ModernButton variant="primary" className="translate-y-4 group-hover:translate-y-0 transition-transform duration-300 pointer-events-auto">
                                    Detayları Gör
                                </ModernButton>
                            </div>
                        </GlassCard>
                    );
                })}
            </div>
        </div>
    );
};

export default Market;
