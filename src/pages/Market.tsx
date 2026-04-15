import { Search, MapPin, SlidersHorizontal, Star, Plus, RefreshCw, AlertCircle, X, ChevronLeft, ChevronDown, Info } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SwapService } from '../lib/services';
import { useAuth } from '../context/AuthContext';
import type { SwapListing } from '../types';

const ListingBadge = ({ listingId }: { listingId: string | null }) => (
    listingId ? (
        <span className="inline-flex items-center px-1.5 py-0.5 bg-[#39ff14]/15 border border-[#39ff14]/30 text-[#39ff14] text-[9px] font-bold tracking-wider shadow-[0_0_6px_rgba(57,255,20,0.2)]">
            {listingId}
        </span>
    ) : null
);

import { MARKET_CITIES, getMarketDistricts } from '../data/marketLocations';
import type { MarketCity } from '../data/marketLocations';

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

    // Close filter drawer on Escape
    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setFilterOpen(false); setLocationOpen(false); setDistrictOpen(false); } };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, []);

    // Close location dropdown on outside click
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

    // Filtering
    const displayListings = listings.filter(item => {
        const itemIsExpired = isExpired(item);
        if (item.status !== 'active' || itemIsExpired) return false;

        // Search filter
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            if (!item.title?.toLowerCase().includes(q) &&
                !item.description?.toLowerCase().includes(q) &&
                !item.listing_id?.toLowerCase().includes(q) &&
                !item.profiles?.full_name?.toLowerCase().includes(q)) return false;
        }

        // Category filter
        if (activeFilter !== 'Tümü' && item.category !== activeFilter) return false;

        // Location filter
        if (selectedLocation !== 'Tüm Konumlar' && item.city !== selectedLocation) return false;

        // District filter
        if (selectedDistrict !== 'Tüm İlçeler' && item.district !== selectedDistrict) return false;

        return true;
    });

    return (
        <div className="w-full flex flex-col animate-in fade-in duration-500 pb-10">

            {/* ═══ SYSTEM NOTE STRIP ═══ */}
            <div className="flex items-center gap-3 px-4 py-3 bg-blue-500/10 border border-blue-500/25 mb-4 backdrop-blur-sm">
                <Info size={14} className="text-blue-400 shrink-0" />
                <p className="text-[11px] font-['Space_Grotesk'] text-blue-300 font-medium tracking-wide">
                    Sistem Notu: Bu bölümde sadece yemek kartı bakiyesi ile alışveriş yapılabilir.
                </p>
            </div>

            {/* ═══ COMPACT HEADER BAR ═══ */}
            <div className="flex items-center gap-2 mb-4">
                {/* Back */}
                <button
                    onClick={() => navigate('/app')}
                    className="p-2 bg-[#1d2023]/80 border border-[#3c4b35]/30 text-[#baccb0]/50 hover:text-[#39ff14] hover:border-[#39ff14]/30 transition-all shrink-0"
                >
                    <ChevronLeft size={16} />
                </button>

                {/* Search */}
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#39ff14]/40" size={14} />
                    <input
                        ref={searchRef}
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="İlan ara..."
                        className="w-full bg-[#1d2023]/80 border border-[#3c4b35]/30 py-2 pl-9 pr-8 text-xs text-[#e1e2e7] font-['Space_Grotesk'] placeholder:text-[#baccb0]/25 focus:outline-none focus:border-[#39ff14]/50 transition-all"
                    />
                    {searchQuery && (
                        <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#baccb0]/30 hover:text-[#39ff14] transition-colors">
                            <X size={12} />
                        </button>
                    )}
                </div>

                {/* Filter Icon */}
                <button
                    onClick={() => setFilterOpen(!filterOpen)}
                    className={`relative p-2 border transition-all shrink-0 ${filterOpen || activeFilter !== 'Tümü'
                        ? 'bg-[#39ff14]/10 border-[#39ff14]/40 text-[#39ff14]'
                        : 'bg-[#1d2023]/80 border-[#3c4b35]/30 text-[#baccb0]/50 hover:text-[#39ff14] hover:border-[#39ff14]/30'
                    }`}
                >
                    <SlidersHorizontal size={14} />
                    {activeFilter !== 'Tümü' && (
                        <div className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-[#39ff14] rounded-full shadow-[0_0_6px_#39ff14]" />
                    )}
                </button>

                {/* ═══ CITY & DISTRICT DUAL DROPDOWNS ═══ */}
                <div className="flex items-center gap-1.5 shrink-0" ref={locationRef}>
                    {/* City Selector */}
                    <div className="relative">
                        <button
                            onClick={() => { setLocationOpen(!locationOpen); setDistrictOpen(false); }}
                            className={`flex items-center gap-1.5 px-3 py-2 border transition-all ${selectedLocation !== 'Tüm Konumlar'
                                ? 'bg-[#39ff14]/10 border-[#39ff14]/30 text-[#39ff14]'
                                : 'bg-[#1d2023]/80 border-[#3c4b35]/30 text-[#baccb0]/50 hover:text-[#39ff14] hover:border-[#39ff14]/30'
                            }`}
                        >
                            <MapPin size={12} />
                            <span className="text-[10px] font-['Space_Grotesk'] font-bold uppercase tracking-wider max-w-[80px] truncate">
                                {selectedLocation === 'Tüm Konumlar' ? 'Şehir' : selectedLocation}
                            </span>
                            <ChevronDown size={10} className="opacity-50" />
                        </button>

                        {locationOpen && (
                            <div className="absolute top-full left-0 mt-1 w-48 bg-[#111417] border border-[#3c4b35]/30 shadow-2xl z-50">
                                <div className="px-3 py-2 border-b border-[#3c4b35]/15">
                                    <span className="text-[8px] font-['Space_Grotesk'] text-[#baccb0]/40 uppercase tracking-[0.2em]">Şehir Seçin</span>
                                </div>
                                <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                                    {LOCATIONS.map(loc => (
                                        <button
                                            key={loc}
                                            onClick={() => { 
                                                setSelectedLocation(loc); 
                                                setSelectedDistrict('Tüm İlçeler');
                                                setLocationOpen(false);
                                                if (loc !== 'Tüm Konumlar') setDistrictOpen(true);
                                            }}
                                            className={`w-full text-left px-4 py-2.5 text-[10px] font-['Space_Grotesk'] transition-all flex items-center gap-2 ${selectedLocation === loc
                                                ? 'bg-[#39ff14]/10 text-[#39ff14] font-bold border-l-2 border-[#39ff14]'
                                                : 'text-[#baccb0]/60 hover:bg-white/[0.02] hover:text-[#e1e2e7] border-l-2 border-transparent'
                                            }`}
                                        >
                                            {loc}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* District Selector */}
                    <div className="relative">
                        <button
                            disabled={selectedLocation === 'Tüm Konumlar'}
                            onClick={() => { setDistrictOpen(!districtOpen); setLocationOpen(false); }}
                            className={`flex items-center gap-1.5 px-3 py-2 border transition-all ${selectedDistrict !== 'Tüm İlçeler'
                                ? 'bg-[#39ff14]/10 border-[#39ff14]/30 text-[#39ff14]'
                                : 'bg-[#1d2023]/80 border-[#3c4b35]/30 text-[#baccb0]/50 hover:text-[#39ff14] hover:border-[#39ff14]/30'
                            } disabled:opacity-30 disabled:cursor-not-allowed`}
                        >
                            <span className="text-[10px] font-['Space_Grotesk'] font-bold uppercase tracking-wider max-w-[80px] truncate">
                                {selectedDistrict === 'Tüm İlçeler' ? 'İlçe' : selectedDistrict}
                            </span>
                            <ChevronDown size={10} className="opacity-50" />
                        </button>

                        {districtOpen && selectedLocation !== 'Tüm Konumlar' && (
                            <div className="absolute top-full right-0 mt-1 w-48 bg-[#111417] border border-[#3c4b35]/30 shadow-2xl z-50">
                                <div className="px-3 py-2 border-b border-[#3c4b35]/15">
                                    <span className="text-[8px] font-['Space_Grotesk'] text-[#baccb0]/40 uppercase tracking-[0.2em]">İlçe Seçin</span>
                                </div>
                                <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                                    <button
                                        onClick={() => { setSelectedDistrict('Tüm İlçeler'); setDistrictOpen(false); }}
                                        className={`w-full text-left px-4 py-2.5 text-[10px] font-['Space_Grotesk'] transition-all ${selectedDistrict === 'Tüm İlçeler'
                                            ? 'bg-[#39ff14]/10 text-[#39ff14] font-bold border-l-2 border-[#39ff14]'
                                            : 'text-[#baccb0]/60 hover:bg-white/[0.02] hover:text-[#e1e2e7] border-l-2 border-transparent'
                                        }`}
                                    >
                                        Tüm İlçeler
                                    </button>
                                    {getMarketDistricts(selectedLocation as MarketCity).map(dist => (
                                        <button
                                            key={dist}
                                            onClick={() => { setSelectedDistrict(dist); setDistrictOpen(false); }}
                                            className={`w-full text-left px-4 py-2.5 text-[10px] font-['Space_Grotesk'] transition-all ${selectedDistrict === dist
                                                ? 'bg-[#39ff14]/10 text-[#39ff14] font-bold border-l-2 border-[#39ff14]'
                                                : 'text-[#baccb0]/60 hover:bg-white/[0.02] hover:text-[#e1e2e7] border-l-2 border-transparent'
                                            }`}
                                        >
                                            {dist}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* ═══ ACTIVE FILTERS BAR ═══ */}
            {(activeFilter !== 'Tümü' || selectedLocation !== 'Tüm Konumlar') && (
                <div className="flex items-center gap-3 mb-3 -mt-1">
                    <div className="w-1 h-3 bg-[#39ff14]" />
                    {activeFilter !== 'Tümü' && (
                        <span className="flex items-center gap-1.5 text-[10px] font-['Space_Grotesk'] uppercase tracking-wider">
                            <span className="text-[#baccb0]/40">Kategori:</span>
                            <span className="text-[#39ff14] font-bold">{activeFilter}</span>
                            <button onClick={() => setActiveFilter('Tümü')} className="text-[#baccb0]/20 hover:text-[#c50015] transition-colors ml-0.5"><X size={10} /></button>
                        </span>
                    )}
                    {selectedLocation !== 'Tüm Konumlar' && (
                        <span className="flex items-center gap-1.5 text-[10px] font-['Space_Grotesk'] uppercase tracking-wider">
                            <span className="text-[#baccb0]/40">Konum:</span>
                            <span className="text-[#39ff14] font-bold">
                                {selectedLocation}
                                {selectedDistrict !== 'Tüm İlçeler' && ` / ${selectedDistrict}`}
                            </span>
                            <button 
                                onClick={() => { 
                                    setSelectedLocation('Tüm Konumlar'); 
                                    setSelectedDistrict('Tüm İlçeler'); 
                                }} 
                                className="text-[#baccb0]/20 hover:text-[#c50015] transition-colors ml-0.5"
                            >
                                <X size={10} />
                            </button>
                        </span>
                    )}
                </div>
            )}

            {/* ═══ FILTER DRAWER ═══ */}
            <div
                className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-50 transition-opacity duration-300 ${filterOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
                onClick={() => setFilterOpen(false)}
            />
            <div className={`fixed top-0 right-0 h-full w-64 bg-[#111417] border-l border-[#3c4b35]/30 z-50 transform transition-transform duration-300 ease-out ${filterOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                <div className="flex flex-col h-full">
                    <div className="flex items-center justify-between px-5 py-4 border-b border-[#3c4b35]/20">
                        <div className="flex items-center gap-2">
                            <SlidersHorizontal size={12} className="text-[#39ff14]" />
                            <span className="text-[10px] font-['Space_Grotesk'] font-bold text-[#e1e2e7] uppercase tracking-widest">Filtreler</span>
                        </div>
                        <button onClick={() => setFilterOpen(false)} className="text-[#baccb0]/40 hover:text-[#c50015] transition-colors p-1">
                            <X size={14} />
                        </button>
                    </div>

                    <div className="flex-1 px-4 py-5">
                        <span className="text-[9px] font-['Space_Grotesk'] text-[#baccb0]/40 uppercase tracking-[0.3em] px-2 mb-2 block">Kategori</span>
                        <div className="flex flex-col gap-0.5">
                            {CATEGORIES.map((cat) => (
                                <button
                                    key={cat}
                                    onClick={() => { setActiveFilter(cat); setFilterOpen(false); }}
                                    className={`flex items-center gap-3 px-3 py-2.5 text-left transition-all ${activeFilter === cat
                                        ? 'bg-[#39ff14]/10 border-l-2 border-[#39ff14] text-[#39ff14]'
                                        : 'border-l-2 border-transparent text-[#baccb0]/50 hover:text-[#e1e2e7] hover:bg-white/[0.02]'
                                    }`}
                                >
                                    <div className={`w-1.5 h-1.5 rounded-full ${activeFilter === cat ? 'bg-[#39ff14] shadow-[0_0_6px_#39ff14]' : 'bg-[#3c4b35]/30'}`} />
                                    <span className="text-xs font-['Space_Grotesk'] font-bold uppercase tracking-wider">{cat}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="px-5 py-3 border-t border-[#3c4b35]/20">
                        <button
                            onClick={() => { setActiveFilter('Tümü'); setSelectedLocation('Tüm Konumlar'); setFilterOpen(false); }}
                            className="w-full py-2 text-[10px] font-['Space_Grotesk'] font-bold uppercase tracking-widest text-[#baccb0]/40 border border-[#3c4b35]/20 hover:text-[#c50015] hover:border-[#c50015]/30 transition-all"
                        >
                            Filtreleri Temizle
                        </button>
                    </div>
                </div>
            </div>

            {/* ═══ LISTING COUNT ═══ */}
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <div className="w-1 h-3 bg-[#39ff14]" />
                    <span className="text-[10px] font-['Space_Grotesk'] text-[#baccb0]/50 uppercase tracking-widest">Aktif İlanlar</span>
                    <span className="text-[10px] font-['Space_Grotesk'] text-[#39ff14] font-bold">{displayListings.length}</span>
                </div>
                <Link to="/app/market/create" className="flex items-center gap-1.5 px-3 py-1.5 bg-[#39ff14]/10 border border-[#39ff14]/30 text-[#39ff14] hover:bg-[#39ff14]/20 transition-all">
                    <Plus size={12} />
                    <span className="text-[10px] font-['Space_Grotesk'] font-bold uppercase tracking-wider">İlan Oluştur</span>
                </Link>
            </div>

            {/* ═══ GRID ═══ */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {loading ? (
                    <div className="col-span-full flex items-center justify-center py-20 gap-3">
                        <div className="w-4 h-4 border-2 border-[#39ff14]/20 border-t-[#39ff14] rounded-full animate-spin" />
                        <span className="text-[10px] font-['Space_Grotesk'] text-[#baccb0]/40 uppercase tracking-widest">Taranıyor...</span>
                    </div>
                ) : displayListings.length === 0 ? (
                    <div className="col-span-full py-20 flex flex-col items-center gap-3">
                        <div className="w-12 h-12 border border-[#3c4b35]/20 flex items-center justify-center">
                            <Search size={20} className="text-[#3c4b35]/30" />
                        </div>
                        <span className="text-xs font-['Space_Grotesk'] text-[#baccb0]/30 uppercase tracking-widest">
                            {searchQuery ? 'Arama sonucu bulunamadı' : 'İlan bulunmuyor'}
                        </span>
                    </div>
                ) : displayListings.map((item) => {
                    const mainPhoto = item.photo_url ? item.photo_url.split(',')[0] : null;
                    const itemIsExpired = isExpired(item);

                    return (
                        <div key={item.id} className="bg-[#191b2e] rounded-[20px] overflow-hidden group transition-all flex flex-col relative shadow-[0_4px_20px_rgba(0,0,0,0.4)]">
                            <Link to={`/app/market/${item.id}`} className="block flex-1 flex flex-col">
                                {/* Image */}
                                <div className={`relative aspect-[4/3] w-full overflow-hidden ${mainPhoto ? '' : 'bg-[#12142d]'}`}>
                                    {mainPhoto ? (
                                        <img src={mainPhoto} alt={item.title} className={`absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${itemIsExpired ? 'grayscale opacity-40' : ''}`} />
                                    ) : (
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <span className="font-black text-3xl text-white/10 font-['Space_Grotesk']">{item.title[0]}</span>
                                        </div>
                                    )}

                                    {itemIsExpired && (
                                        <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-2 z-10">
                                            <AlertCircle className="text-[#c50015]" size={20} />
                                            <span className="text-[9px] font-black font-['Space_Grotesk'] text-[#c50015] uppercase tracking-[0.2em]">Süresi Doldu</span>
                                        </div>
                                    )}

                                    {/* Top Right Rating Badge */}
                                    {!itemIsExpired && (
                                        <div className="absolute top-2 right-2 z-20 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-xl flex items-center gap-1.5 border border-white/5">
                                            <Star size={12} className="text-yellow-400 fill-yellow-400" />
                                            <span className="text-white font-bold text-xs">{item.profiles?.rating || '5.0'}</span>
                                        </div>
                                    )}

                                    {/* Bottom Left Listing ID Badge */}
                                    {item.listing_id && (
                                        <div className="absolute bottom-2 left-2 z-20 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-xl border border-white/5">
                                            <span className="text-[#00e5ff] text-[10px] font-black uppercase tracking-widest">{item.listing_id}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Content */}
                                <div className="p-4 flex-1 flex flex-col">
                                    <h3 className="text-white font-bold text-[15px] leading-tight line-clamp-1">{item.title}</h3>
                                    <p className="text-[#8c91a5] text-xs mt-1 mb-8 line-clamp-1">{item.description || item.title}</p>
                                    
                                    <div className="mt-auto flex justify-between items-end">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full bg-[#12142d] overflow-hidden shrink-0 border border-white/5">
                                                <img
                                                    src={item.profiles?.avatar_url || `https://ui-avatars.com/api/?name=${(item.profiles?.full_name || 'X').replace(' ', '+')}&background=12142d&color=00e5ff`}
                                                    alt=""
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-[9px] text-[#8c91a5] font-bold uppercase tracking-wider mb-0.5">SATICI</span>
                                                <span className="text-white text-[13px] font-bold truncate max-w-[80px]">{item.profiles?.full_name || 'Anonim'}</span>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <span className="text-[9px] text-[#8c91a5] font-bold uppercase tracking-wider mb-0.5">FİYAT</span>
                                            <span className="text-lg font-black text-[#00e5ff] tracking-tight">₺{Number(item.required_balance).toLocaleString('tr-TR')}</span>
                                        </div>
                                    </div>
                                </div>
                            </Link>

                            {itemIsExpired && item.owner_id === user?.id && (
                                <button
                                    onClick={(e) => handleRenew(e, item.id)}
                                    disabled={renewingId === item.id}
                                    className="absolute bottom-3 left-3 right-3 bg-[#39ff14] text-[#022100] py-2 font-black text-[10px] font-['Space_Grotesk'] uppercase tracking-widest flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(57,255,20,0.3)] hover:brightness-110 active:scale-95 transition-all z-30"
                                >
                                    {renewingId === item.id ? (
                                        <div className="w-3.5 h-3.5 border-2 border-[#022100]/20 border-t-[#022100] rounded-full animate-spin" />
                                    ) : (
                                        <>
                                            <RefreshCw size={12} />
                                            Yinele
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    );
};

export default Market;
