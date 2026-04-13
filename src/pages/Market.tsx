import { Search, MapPin, SlidersHorizontal, Star, Plus, RefreshCw, AlertCircle, X, ChevronDown } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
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

const CATEGORIES = ['Tüm İlanlar', 'Yemek Kartları', 'Hediye Kartları', 'Kuponlar'];

const Market = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('Pazar');
    const [activeFilter, setActiveFilter] = useState('Tüm İlanlar');
    const [listings, setListings] = useState<SwapListing[]>([]);
    const [loading, setLoading] = useState(true);
    const [renewingId, setRenewingId] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterOpen, setFilterOpen] = useState(false);
    const searchRef = useRef<HTMLInputElement>(null);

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

    useEffect(() => {
        fetchListings();
    }, []);

    // Close filter drawer on Escape
    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setFilterOpen(false); };
        if (filterOpen) window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [filterOpen]);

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
            alert("İlan yenilenirken bir hata oluştu.");
        } finally {
            setRenewingId(null);
        }
    };

    // Tab + search + category filtering
    const displayListings = listings.filter(item => {
        const itemIsExpired = isExpired(item);

        if (activeTab === 'İlanlarım') {
            return item.owner_id === user?.id && item.status !== 'completed';
        } else {
            if (item.status !== 'active' || itemIsExpired) return false;
        }

        // Search filter
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            const matchTitle = item.title?.toLowerCase().includes(q);
            const matchDesc = item.description?.toLowerCase().includes(q);
            const matchId = item.listing_id?.toLowerCase().includes(q);
            const matchSeller = item.profiles?.full_name?.toLowerCase().includes(q);
            if (!matchTitle && !matchDesc && !matchId && !matchSeller) return false;
        }

        return true;
    });

    return (
        <div className="w-full flex flex-col animate-in fade-in duration-500 pb-10">

            {/* ═══ SENTINEL HEADER BAR ═══ */}
            <div className="flex items-center gap-3 mb-6">
                {/* Search */}
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#39ff14]/40" size={16} />
                    <input
                        ref={searchRef}
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="İlan ara..."
                        className="w-full bg-[#1d2023]/80 border border-[#3c4b35]/30 py-2.5 pl-10 pr-4 text-xs text-[#e1e2e7] font-['Space_Grotesk'] placeholder:text-[#baccb0]/30 focus:outline-none focus:border-[#39ff14]/50 transition-all"
                    />
                    {searchQuery && (
                        <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#baccb0]/40 hover:text-[#39ff14] transition-colors">
                            <X size={14} />
                        </button>
                    )}
                </div>

                {/* Filter Icon */}
                <button
                    onClick={() => setFilterOpen(!filterOpen)}
                    className={`relative p-2.5 border transition-all group ${filterOpen
                        ? 'bg-[#39ff14]/10 border-[#39ff14]/40 text-[#39ff14]'
                        : 'bg-[#1d2023]/80 border-[#3c4b35]/30 text-[#baccb0]/60 hover:text-[#39ff14] hover:border-[#39ff14]/30'
                        }`}
                >
                    <SlidersHorizontal size={16} />
                    {activeFilter !== 'Tüm İlanlar' && (
                        <div className="absolute -top-1 -right-1 w-2 h-2 bg-[#39ff14] rounded-full shadow-[0_0_6px_#39ff14]" />
                    )}
                </button>

                {/* Location */}
                <button className="flex items-center gap-1.5 px-3 py-2.5 bg-[#1d2023]/80 border border-[#3c4b35]/30 text-[#baccb0]/60 hover:text-[#39ff14] hover:border-[#39ff14]/30 transition-all">
                    <MapPin size={14} />
                    <span className="text-[10px] font-['Space_Grotesk'] font-bold uppercase tracking-wider hidden sm:inline">Konum</span>
                    <ChevronDown size={12} className="opacity-40" />
                </button>

                {/* Pazar / İlanlarım Toggle */}
                <div className="flex border border-[#3c4b35]/30 bg-[#1d2023]/80 overflow-hidden">
                    <button
                        onClick={() => setActiveTab('Pazar')}
                        className={`px-4 py-2.5 text-[10px] font-['Space_Grotesk'] font-bold uppercase tracking-widest transition-all ${activeTab === 'Pazar'
                            ? 'bg-[#39ff14]/10 text-[#39ff14] border-r border-[#39ff14]/20'
                            : 'text-[#baccb0]/40 hover:text-[#baccb0] border-r border-[#3c4b35]/20'
                            }`}
                    >
                        Pazar
                    </button>
                    <button
                        onClick={() => setActiveTab('İlanlarım')}
                        className={`px-4 py-2.5 text-[10px] font-['Space_Grotesk'] font-bold uppercase tracking-widest transition-all ${activeTab === 'İlanlarım'
                            ? 'bg-[#39ff14]/10 text-[#39ff14]'
                            : 'text-[#baccb0]/40 hover:text-[#baccb0]'
                            }`}
                    >
                        İlanlarım
                    </button>
                </div>
            </div>

            {/* ═══ ACTIVE FILTER INDICATOR ═══ */}
            {activeFilter !== 'Tüm İlanlar' && (
                <div className="flex items-center gap-2 mb-4 -mt-2">
                    <div className="w-1 h-4 bg-[#39ff14]" />
                    <span className="text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 uppercase tracking-widest">Filtre:</span>
                    <span className="text-[10px] font-['Space_Grotesk'] text-[#39ff14] font-bold uppercase tracking-widest">{activeFilter}</span>
                    <button onClick={() => setActiveFilter('Tüm İlanlar')} className="ml-1 text-[#baccb0]/30 hover:text-[#c50015] transition-colors">
                        <X size={12} />
                    </button>
                </div>
            )}

            {/* ═══ FILTER DRAWER (Slides from right) ═══ */}
            {/* Backdrop */}
            <div
                className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-50 transition-opacity duration-300 ${filterOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
                onClick={() => setFilterOpen(false)}
            />
            {/* Drawer Panel */}
            <div className={`fixed top-0 right-0 h-full w-72 bg-[#111417] border-l border-[#3c4b35]/30 z-50 transform transition-transform duration-300 ease-out ${filterOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                <div className="flex flex-col h-full">
                    {/* Drawer Header */}
                    <div className="flex items-center justify-between px-6 py-5 border-b border-[#3c4b35]/20">
                        <div className="flex items-center gap-2">
                            <SlidersHorizontal size={14} className="text-[#39ff14]" />
                            <span className="text-xs font-['Space_Grotesk'] font-bold text-[#e1e2e7] uppercase tracking-widest">Filtreler</span>
                        </div>
                        <button onClick={() => setFilterOpen(false)} className="text-[#baccb0]/40 hover:text-[#c50015] transition-colors p-1">
                            <X size={16} />
                        </button>
                    </div>

                    {/* Category List */}
                    <div className="flex-1 px-4 py-6">
                        <span className="text-[9px] font-['Space_Grotesk'] text-[#baccb0]/40 uppercase tracking-[0.3em] px-2 mb-3 block">Kategori</span>
                        <div className="flex flex-col gap-1">
                            {CATEGORIES.map((cat) => (
                                <button
                                    key={cat}
                                    onClick={() => { setActiveFilter(cat); setFilterOpen(false); }}
                                    className={`flex items-center gap-3 px-3 py-3 text-left transition-all group ${activeFilter === cat
                                        ? 'bg-[#39ff14]/10 border-l-2 border-[#39ff14] text-[#39ff14]'
                                        : 'border-l-2 border-transparent text-[#baccb0]/60 hover:text-[#e1e2e7] hover:bg-white/[0.02]'
                                        }`}
                                >
                                    <div className={`w-1.5 h-1.5 rounded-full transition-all ${activeFilter === cat ? 'bg-[#39ff14] shadow-[0_0_6px_#39ff14]' : 'bg-[#3c4b35]/40 group-hover:bg-[#baccb0]/40'}`} />
                                    <span className="text-xs font-['Space_Grotesk'] font-bold uppercase tracking-wider">{cat}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Drawer Footer */}
                    <div className="px-6 py-4 border-t border-[#3c4b35]/20">
                        <button
                            onClick={() => { setActiveFilter('Tüm İlanlar'); setFilterOpen(false); }}
                            className="w-full py-2.5 text-[10px] font-['Space_Grotesk'] font-bold uppercase tracking-widest text-[#baccb0]/40 border border-[#3c4b35]/20 hover:text-[#c50015] hover:border-[#c50015]/30 transition-all"
                        >
                            Filtreleri Temizle
                        </button>
                    </div>
                </div>
            </div>

            {/* ═══ LISTING COUNT ═══ */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="w-1 h-3 bg-[#39ff14]" />
                    <span className="text-[10px] font-['Space_Grotesk'] text-[#baccb0]/50 uppercase tracking-widest">
                        {activeTab === 'Pazar' ? 'Aktif İlanlar' : 'Kendi İlanlarım'}
                    </span>
                    <span className="text-[10px] font-['Space_Grotesk'] text-[#39ff14] font-bold">{displayListings.length}</span>
                </div>
            </div>

            {/* ═══ GRID — starts immediately, no gap wasted ═══ */}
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
                        <div key={item.id} className="bg-[#1d2023]/60 border border-[#3c4b35]/15 overflow-hidden group hover:border-[#39ff14]/20 transition-all flex flex-col relative backdrop-blur-sm">
                            <Link to={`/app/market/${item.id}`} className="block flex-1 flex flex-col">
                                {/* Image */}
                                <div className={`relative aspect-square w-full overflow-hidden ${mainPhoto ? '' : 'bg-[#1d2023]'}`}>
                                    {mainPhoto ? (
                                        <img src={mainPhoto} alt={item.title} className={`absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${itemIsExpired ? 'grayscale opacity-40' : ''}`} />
                                    ) : (
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <span className={`font-black text-3xl text-[#3c4b35]/30 font-['Space_Grotesk'] ${itemIsExpired ? 'opacity-30' : ''}`}>{item.title[0]}</span>
                                        </div>
                                    )}

                                    {/* Expired Overlay */}
                                    {itemIsExpired && (
                                        <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-2 z-10">
                                            <AlertCircle className="text-[#c50015]" size={20} />
                                            <span className="text-[9px] font-black font-['Space_Grotesk'] text-[#c50015] uppercase tracking-[0.2em]">Süresi Doldu</span>
                                        </div>
                                    )}

                                    {/* Hover gradient */}
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#111417]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                                    {/* Listing ID */}
                                    {item.listing_id && (
                                        <div className="absolute top-2 left-2 z-20">
                                            <ListingBadge listingId={item.listing_id} />
                                        </div>
                                    )}

                                    {/* Status badge for own listings */}
                                    {activeTab === 'İlanlarım' && item.status === 'pending' && (
                                        <div className="absolute top-2 right-2 z-20">
                                            <span className="px-1.5 py-0.5 bg-orange-500/20 border border-orange-500/30 text-orange-400 text-[8px] font-bold font-['Space_Grotesk'] uppercase tracking-wider">
                                                Onay Bekliyor
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {/* Content */}
                                <div className="p-3 flex-1 flex flex-col gap-1.5">
                                    <div className="flex items-start justify-between gap-2">
                                        <h3 className={`text-[#e1e2e7] font-bold text-sm leading-tight flex-1 line-clamp-1 font-['Space_Grotesk'] ${itemIsExpired ? 'text-[#baccb0]/30' : ''}`}>{item.title}</h3>
                                        {!itemIsExpired && (
                                            <div className="flex items-center gap-1 shrink-0">
                                                <Star size={10} className="text-[#39ff14] fill-[#39ff14]" />
                                                <span className="text-[#baccb0]/60 font-bold text-[10px] font-['Space_Grotesk']">{item.profiles?.rating || '5.0'}</span>
                                            </div>
                                        )}
                                    </div>

                                    <p className={`text-lg font-black font-['Space_Grotesk'] tracking-tight ${itemIsExpired ? 'text-[#baccb0]/20' : 'text-white'}`}>
                                        ₺{Number(item.required_balance).toLocaleString('tr-TR')}
                                    </p>

                                    <div className="mt-auto pt-2 border-t border-[#3c4b35]/10 flex items-center gap-2">
                                        <div className="w-5 h-5 rounded-full border border-[#3c4b35]/20 overflow-hidden shrink-0">
                                            <img
                                                src={item.profiles?.avatar_url || `https://ui-avatars.com/api/?name=${(item.profiles?.full_name || 'X').replace(' ', '+')}&background=222&color=39ff14`}
                                                alt=""
                                                className={`w-full h-full object-cover ${itemIsExpired ? 'grayscale' : ''}`}
                                            />
                                        </div>
                                        <p className="text-[#baccb0]/40 text-[10px] font-['Space_Grotesk'] font-medium truncate">{item.profiles?.full_name || 'Anonim'}</p>
                                    </div>
                                </div>
                            </Link>

                            {/* Renew button for expired own listings */}
                            {activeTab === 'İlanlarım' && itemIsExpired && (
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

            {/* ═══ FAB ═══ */}
            <Link
                to="/app/market/create"
                className="fixed bottom-24 right-4 md:bottom-10 md:right-10 w-12 h-12 bg-[#111417] border border-[#39ff14]/30 flex items-center justify-center text-[#39ff14] shadow-[0_0_20px_rgba(57,255,20,0.15)] z-40 transition-all hover:bg-[#39ff14]/10 hover:shadow-[0_0_30px_rgba(57,255,20,0.3)] active:scale-95"
            >
                <Plus size={22} />
            </Link>
        </div>
    );
};

export default Market;
