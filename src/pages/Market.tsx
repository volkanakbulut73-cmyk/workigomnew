import { Search, MapPin, SlidersHorizontal, Star, Plus, RefreshCw, AlertCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { SwapService } from '../lib/services';
import { useAuth } from '../context/AuthContext';
import type { SwapListing } from '../types';

const ListingBadge = ({ listingId }: { listingId: string | null }) => (
    listingId ? (
        <span className="inline-flex items-center px-1.5 py-0.5 bg-[#39ff14]/15 border border-[#39ff14]/30 text-[#39ff14] text-[9px] font-bold tracking-wider rounded shadow-[0_0_6px_rgba(57,255,20,0.2)]">
            {listingId}
        </span>
    ) : null
);

const Market = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('Pazar');
    const [activeFilter, setActiveFilter] = useState('Tüm İlanlar');
    const [listings, setListings] = useState<SwapListing[]>([]);
    const [loading, setLoading] = useState(true);
    const [renewingId, setRenewingId] = useState<string | null>(null);

    const fetchListings = async () => {
        try {
            setLoading(true);
            // Fetch all for now and filter client side to handle 'İlanlarım' which might include expired
            const { data, error } = await (SwapService as any).supabase
                .from('swap_listings')
                .select(`*, profiles(full_name, rating, avatar_url)`)
                .order('created_at', { ascending: false });
            
            if (error) throw error;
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

    // Tab based filtering
    const displayListings = listings.filter(item => {
        const itemIsExpired = isExpired(item);
        
        if (activeTab === 'İlanlarım') {
            // Show only own listings. Include active, pending, and expired.
            return item.owner_id === user?.id && item.status !== 'completed';
        } else {
            // Pazar tab: Only active and NOT expired
            return item.status === 'active' && !itemIsExpired;
        }
    });

    return (
        <div className="w-full flex flex-col gap-6 animate-in fade-in duration-500 pb-10">
            {/* Search Bar */}
            <div className="relative w-full">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input
                    type="text"
                    placeholder="Ürün, marka veya kategori ara..."
                    className="w-full bg-[#16172d] border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-sm text-white focus:outline-none focus:border-[#39ff14]/40 transition-colors placeholder:text-slate-500"
                />
            </div>

            {/* Main Tabs & Filters Container */}
            <div className="flex flex-col gap-4 bg-[#16172d] p-4 rounded-3xl border border-white/5">
                {/* Pazar / İlanlarım Tab */}
                <div className="flex w-full bg-[#0a0b1e] rounded-xl p-1 border border-white/5">
                    <button
                        onClick={() => setActiveTab('Pazar')}
                        className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 rounded-lg transition-all ${activeTab === 'Pazar'
                            ? 'bg-white text-[#0a0b1e] shadow-md'
                            : 'text-slate-400 hover:text-white'
                            }`}
                    >
                        Pazar
                    </button>
                    <button
                        onClick={() => setActiveTab('İlanlarım')}
                        className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 rounded-lg transition-all ${activeTab === 'İlanlarım'
                            ? 'bg-white text-[#0a0b1e] shadow-md'
                            : 'text-slate-400 hover:text-white'
                            }`}
                    >
                        İlanlarım
                    </button>
                </div>

                {/* Filtrele & Konum */}
                <div className="flex gap-3">
                    <button className="flex-1 py-3 px-4 rounded-xl border border-slate-700 flex items-center justify-center gap-2 text-slate-300 font-bold text-sm bg-slate-800/50 hover:bg-slate-700 transition-colors">
                        <SlidersHorizontal size={18} />
                        Filtrele
                    </button>
                    <button className="flex-1 py-3 px-4 rounded-xl border border-white/10 flex items-center justify-between text-white font-semibold text-sm bg-[#0a0b1e] hover:bg-white/5 transition-colors">
                        <div className="flex items-center gap-2 text-indigo-400">
                            <MapPin size={18} />
                            <span className="text-white text-xs">Konum</span>
                        </div>
                        <span className="text-slate-500 text-xs text-right">⌄</span>
                    </button>
                </div>
            </div>

            {/* Pill Filters */}
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
                {['Tüm İlanlar', 'Yemek Kartları', 'Hediye Kartları', 'Kuponlar'].map((filter) => (
                    <button
                        key={filter}
                        onClick={() => setActiveFilter(filter)}
                        className={`shrink-0 px-6 py-2.5 rounded-full text-sm font-bold transition-all ${activeFilter === filter
                            ? 'bg-slate-100 text-[#0a0b1e]'
                            : 'bg-[#16172d] border border-white/10 text-slate-400 hover:text-white hover:border-white/20'
                            }`}
                    >
                        {filter}
                    </button>
                ))}
            </div>

            {/* Grid Layout for Active Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:gap-6 gap-3 sm:gap-4 mt-2">
                {loading ? (
                    <div className="col-span-full py-20 text-center text-slate-500 font-bold">İlanlar yükleniyor...</div>
                ) : displayListings.length === 0 ? (
                    <div className="col-span-full py-20 text-center text-slate-500 font-bold">Burada henüz hiç ilan yok.</div>
                ) : displayListings.map((item) => {
                    const mainPhoto = item.photo_url ? item.photo_url.split(',')[0] : null;
                    const itemIsExpired = isExpired(item);

                    return (
                        <div key={item.id} className="bg-[#111226] border border-white/10 rounded-2xl overflow-hidden shadow-sm group hover:border-slate-600 transition-all flex flex-col relative">
                            <Link to={`/app/market/${item.id}`} className="block flex-1 flex flex-col">
                                {/* Image Section */}
                                <div className={`relative aspect-square w-full flex flex-col justify-end overflow-hidden ${mainPhoto ? 'bg-transparent' : 'bg-slate-800'}`}>
                                    {mainPhoto ? (
                                        <img src={mainPhoto} alt={item.title} className={`absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 ${itemIsExpired ? 'grayscale opacity-50' : ''}`} />
                                    ) : (
                                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-white/5 rounded-2xl backdrop-blur-sm border border-white/10 flex items-center justify-center">
                                            <span className={`font-bold text-white/40 text-2xl ${itemIsExpired ? 'text-white/20' : ''}`}>{item.title[0]}</span>
                                        </div>
                                    )}
                                    
                                    {/* Overlay for Expired */}
                                    {itemIsExpired && (
                                        <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center gap-2 z-10">
                                            <AlertCircle className="text-red-500" size={24} />
                                            <span className="text-[10px] font-black text-red-500 uppercase tracking-[0.2em] bg-black/60 px-3 py-1 rounded">Süresi Doldu</span>
                                        </div>
                                    )}

                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                    {/* Listing ID Badge */}
                                    {item.listing_id && (
                                        <div className="absolute top-2 left-2 z-20">
                                            <ListingBadge listingId={item.listing_id} />
                                        </div>
                                    )}
                                </div>

                                {/* Content Section */}
                                <div className="p-4 flex-1 flex flex-col gap-2">
                                    <div className="flex items-start justify-between gap-2">
                                        <h3 className={`text-white font-bold text-sm leading-tight flex-1 line-clamp-1 ${itemIsExpired ? 'text-slate-500' : ''}`}>{item.title}</h3>
                                        {!itemIsExpired && (
                                            <div className="flex items-center gap-1 shrink-0">
                                                <Star size={12} className="text-yellow-400 fill-yellow-400" />
                                                <span className="text-slate-400 font-bold text-xs">{item.profiles?.rating || '5.0'}</span>
                                            </div>
                                        )}
                                    </div>

                                    <p className={`text-white font-extrabold text-lg tracking-tight ${itemIsExpired ? 'text-slate-500' : ''}`}>₺{Number(item.required_balance).toLocaleString('tr-TR')}</p>

                                    <div className="mt-auto pt-3 border-t border-white/5 flex items-center gap-2">
                                        <div className="w-6 h-6 rounded-full border border-white/10 overflow-hidden shrink-0">
                                            {item.profiles?.avatar_url ? (
                                                <img src={item.profiles.avatar_url} alt="Avatar" className={`w-full h-full object-cover ${itemIsExpired ? 'grayscale' : ''}`} />
                                            ) : (
                                                <img src={`https://ui-avatars.com/api/?name=${(item.profiles?.full_name || 'X').replace(' ', '+')}&background=random&color=fff`} alt={item.profiles?.full_name || 'S'} className="w-full h-full object-cover" />
                                            )}
                                        </div>
                                        <p className="text-slate-400 text-[11px] font-medium truncate">{item.profiles?.full_name || 'Anonim'}</p>
                                    </div>
                                </div>
                            </Link>

                            {/* Renew Button Overlay for Owers on Expired items */}
                            {activeTab === 'İlanlarım' && itemIsExpired && (
                                <button 
                                    onClick={(e) => handleRenew(e, item.id)}
                                    disabled={renewingId === item.id}
                                    className="absolute bottom-4 left-4 right-4 bg-[#39ff14] text-[#0a0b1e] py-2.5 rounded-xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(57,255,20,0.4)] hover:scale-105 active:scale-95 transition-all z-30"
                                >
                                    {renewingId === item.id ? (
                                        <div className="w-4 h-4 border-2 border-[#0a0b1e]/20 border-t-[#0a0b1e] rounded-full animate-spin"></div>
                                    ) : (
                                        <>
                                            <RefreshCw size={14} />
                                            Yinele
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    )
                })}
            </div>

            {/* Floating Action Button */}
            <Link to="/app/market/create" className="fixed bottom-24 right-4 md:bottom-10 md:right-10 w-14 h-14 bg-[#0a0b1e] border border-[#39ff14]/20 rounded-full flex items-center justify-center text-[#39ff14] shadow-[0_4px_20px_rgba(0,0,0,0.5)] z-40 transition-transform active:scale-95 hover:scale-105">
                <Plus size={28} />
            </Link>
        </div>
    );
};

export default Market;
