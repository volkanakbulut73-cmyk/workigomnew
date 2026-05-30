import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { MapPin, Clock, User, CheckCircle, XCircle, Loader2, Package, Search, Archive, Radio, ShieldAlert, Calendar } from 'lucide-react';

interface SwapItem {
  id: string;
  listing_id: string | null;
  owner_id: string;
  title: string;
  description: string | null;
  required_balance: number;
  photo_url: string | null;
  city: string | null;
  district: string | null;
  status: string;
  created_at: string;
  expiry_date: string | null;
  profiles?: { full_name: string; avatar_url: string } | null;
}

const ListingBadge = ({ listingId }: { listingId: string | null }) => (
  listingId ? (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#39ff14]/10 border border-[#39ff14]/30 text-[#39ff14] text-[10px] font-bold font-['Space_Grotesk'] uppercase tracking-wider shadow-[0_0_8px_rgba(57,255,20,0.15)]">
      {listingId}
    </span>
  ) : null
);

const AdminMarket: React.FC = () => {
  const [listings, setListings] = useState<SwapItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [archiveSearch, setArchiveSearch] = useState('');
  const [activeSearch, setActiveSearch] = useState('');

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('swap_listings')
        .select('*, profiles(full_name, avatar_url)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setListings(data || []);
    } catch (err) {
      console.error('Admin Market fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await supabase.from('swap_listings').update({ status: 'active' }).eq('id', id);
      fetchListings();
    } catch (err) { console.error(err); }
  };

  const handleReject = async (id: string) => {
    try {
      await supabase.from('swap_listings').update({ status: 'rejected' }).eq('id', id);
      fetchListings();
    } catch (err) { console.error(err); }
  };

  const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const getFirstImage = (photoUrl: string | null) => photoUrl ? photoUrl.split(',')[0] : null;

  const isExpired = (item: SwapItem) => {
    if (item.status === 'expired') return true;
    if (!item.expiry_date) return false;
    return new Date(item.expiry_date) < new Date();
  };

  const pending = listings.filter(l => l.status === 'pending');
  const active = listings.filter(l => l.status === 'active' && !isExpired(l));
  const completed = listings.filter(l => ['completed', 'rejected', 'expired'].includes(l.status) || isExpired(l));

  const filteredCompleted = archiveSearch.trim()
    ? completed.filter(l =>
        l.title?.toLowerCase().includes(archiveSearch.toLowerCase()) ||
        l.listing_id?.toLowerCase().includes(archiveSearch.toLowerCase()) ||
        l.profiles?.full_name?.toLowerCase().includes(archiveSearch.toLowerCase())
      )
    : completed;

  const filteredActive = activeSearch.trim()
    ? active.filter(l =>
        l.title?.toLowerCase().includes(activeSearch.toLowerCase()) ||
        l.listing_id?.toLowerCase().includes(activeSearch.toLowerCase()) ||
        l.profiles?.full_name?.toLowerCase().includes(activeSearch.toLowerCase())
      )
    : active;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={28} className="animate-spin text-[#39ff14]" />
      </div>
    );
  }

  return (
    <div className="p-10 flex flex-col gap-10 text-[#e1e2e7]">
      {/* Page Header */}
      <div className="flex flex-col gap-2">
        <span className="text-[10px] font-['Space_Grotesk'] tracking-[0.4em] text-[#39ff14]/60 uppercase">Ticaret Merkezi // Pazar</span>
        <h2 className="text-3xl font-['Space_Grotesk'] font-bold text-[#e1e2e7] uppercase tracking-tight">Market Yönetimi</h2>
        <p className="text-[#baccb0]/60 font-['Space_Grotesk'] text-xs uppercase tracking-wider">
          Toplam: <span className="text-[#39ff14] font-bold">{listings.length}</span> · Bekleyen: <span className="text-yellow-400 font-bold">{pending.length}</span> · Aktif: <span className="text-[#39ff14] font-bold">{active.length}</span>
        </p>
      </div>

      {/* ═══════ SECTION 1: ONAY VİTRİNİ (Pending) ═══════ */}
      <section>
        <div className="flex items-center gap-2 mb-6">
          <ShieldAlert size={16} className="text-yellow-400" />
          <h3 className="font-['Space_Grotesk'] font-bold text-sm text-[#e1e2e7] uppercase tracking-widest">Onay Bekleyenler</h3>
          <span className="text-[9px] font-['Space_Grotesk'] text-yellow-500 border border-yellow-500/20 px-2 py-0.5 uppercase">{pending.length} Talep</span>
        </div>

        {pending.length === 0 ? (
          <div className="p-10 bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/20 border-dashed rounded-lg flex flex-col items-center justify-center gap-3">
            <CheckCircle size={32} className="text-[#39ff14]/20" />
            <p className="text-[#baccb0]/40 font-['Space_Grotesk'] text-sm uppercase tracking-wide">Bekleyen onay bulunmuyor</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pending.map((item) => (
              <div key={item.id} className="group relative bg-[#1d2023]/80 backdrop-blur-xl border border-[#3c4b35]/20 hover:border-[#39ff14]/40 transition-all p-5 flex flex-col gap-4 overflow-hidden">
                {/* Visual Glitch Decor */}
                <div className="absolute top-0 left-0 w-1 h-full bg-yellow-500/40"></div>
                
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="relative w-12 h-12 border border-[#3c4b35]/40 overflow-hidden">
                      {getFirstImage(item.photo_url) ? (
                        <img src={getFirstImage(item.photo_url)!} className="w-full h-full object-cover" alt="" />
                      ) : (
                        <Package size={20} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[#3c4b35]" />
                      )}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[#e1e2e7] uppercase font-['Space_Grotesk']">{item.title}</h4>
                      <p className="text-[10px] text-[#baccb0]/50 uppercase flex items-center gap-1 font-['Space_Grotesk']">
                        <User size={10} /> {item.profiles?.full_name || 'Anonim'}
                      </p>
                      <div className="mt-1"><ListingBadge listingId={item.listing_id} /></div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-black text-[#39ff14] font-['Space_Grotesk'] leading-none">₺{item.required_balance}</p>
                    <span className="text-[9px] text-yellow-500 font-bold uppercase tracking-tighter">Onay Bekliyor</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px] uppercase font-['Space_Grotesk'] text-[#baccb0]/40">
                  <div className="flex items-center gap-1.5 bg-black/20 p-2 border border-white/5">
                    <MapPin size={10} /> {item.city || 'Belirtilmemiş'}
                  </div>
                  <div className="flex items-center gap-1.5 bg-black/20 p-2 border border-white/5">
                    <Clock size={10} /> {formatDate(item.created_at)}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button onClick={() => handleApprove(item.id)} className="flex-1 py-2.5 bg-[#39ff14] text-[#0a0b1e] font-black text-[10px] uppercase tracking-widest hover:bg-[#32e012] transition-colors flex items-center justify-center gap-2">
                    <CheckCircle size={14} /> ONAYLA
                  </button>
                  <button onClick={() => handleReject(item.id)} className="px-4 py-2.5 bg-black/40 border border-[#c50015]/30 text-[#c50015] font-black text-[10px] uppercase tracking-widest hover:bg-[#c50015]/10 transition-colors">
                    <XCircle size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ═══════ SECTION 2: AKTİF PAZAR (Table View) ═══════ */}
      <section>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2">
            <Radio size={16} className="text-[#39ff14] animate-pulse" />
            <h3 className="font-['Space_Grotesk'] font-bold text-sm text-[#e1e2e7] uppercase tracking-widest">Aktif İlanlar</h3>
            <span className="text-[9px] font-['Space_Grotesk'] text-[#39ff14] border border-[#39ff14]/20 px-2 py-0.5 uppercase">{active.length} Yayında</span>
          </div>

          <div className="relative w-80">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#39ff14]/40" />
            <input
              type="text"
              value={activeSearch}
              onChange={(e) => setActiveSearch(e.target.value)}
              placeholder="Aktif İlanlarda Ara..."
              className="w-full bg-[#111417] border border-[#3c4b35]/30 pl-9 pr-4 py-2 text-xs text-[#e1e2e7] font-['Space_Grotesk'] placeholder:text-[#baccb0]/20 focus:outline-none focus:border-[#39ff14]/50 transition-all font-bold"
            />
          </div>
        </div>

        {filteredActive.length === 0 ? (
          <div className="p-6 bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/20 border-dashed rounded-lg">
            <p className="text-[#baccb0]/30 font-['Space_Grotesk'] text-sm uppercase text-center">
              {activeSearch ? 'Arama sonucu bulunamadı' : 'Aktif ilan bulunmuyor'}
            </p>
          </div>
        ) : (
          <div className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/20 shadow-[0_0_25px_rgba(77,124,255,0.3)]">
            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-black/20 border-b border-[#3c4b35]/20">
                    <th className="p-4 text-[10px] font-black font-['Space_Grotesk'] text-[#baccb0]/50 uppercase tracking-widest">OPERATÖR</th>
                    <th className="p-4 text-[10px] font-black font-['Space_Grotesk'] text-[#baccb0]/50 uppercase tracking-widest">İLAN // TALEP</th>
                    <th className="p-4 text-[10px] font-black font-['Space_Grotesk'] text-[#baccb0]/50 uppercase tracking-widest">TUTAR</th>
                    <th className="p-4 text-[10px] font-black font-['Space_Grotesk'] text-[#baccb0]/50 uppercase tracking-widest">DURUM</th>
                    <th className="p-4 text-[10px] font-black font-['Space_Grotesk'] text-[#baccb0]/50 uppercase tracking-widest">LOG</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-['Space_Grotesk']">
                  {filteredActive.map((item) => (
                    <tr key={item.id} className="hover:bg-[#39ff14]/[0.02] transition-colors group">
                      <td className="p-4 text-sm text-[#e1e2e7] font-medium font-['Space_Grotesk'] capitalize">
                        {item.profiles?.full_name || 'Anonim'}
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col gap-1">
                          <span className="text-sm text-[#baccb0] line-clamp-1">{item.title}</span>
                          <div><ListingBadge listingId={item.listing_id} /></div>
                        </div>
                      </td>
                      <td className="p-4 text-sm font-bold text-[#39ff14] font-['Space_Grotesk']">
                        ₺{item.required_balance}
                      </td>
                      <td className="p-4">
                        <span className="inline-flex px-2 py-0.5 text-[9px] font-black border border-[#39ff14]/20 text-[#39ff14] bg-[#39ff14]/5 tracking-widest uppercase">
                          YAYINDA
                        </span>
                      </td>
                      <td className="p-4 text-[10px] text-[#baccb0]/40 font-mono tracking-tighter">
                        {formatDate(item.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* ═══════ SECTION 3: OPERASYON GEÇMİŞİ (Table View) ═══════ */}
      <section className="mt-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#1d2023] border border-[#3c4b35]/20 flex items-center justify-center">
              <Archive size={20} className="text-[#39ff14]" />
            </div>
            <div>
              <h3 className="font-['Space_Grotesk'] font-bold text-lg text-[#e1e2e7] uppercase tracking-tighter">Operasyon Geçmişi</h3>
              <p className="text-[10px] text-[#baccb0]/40 uppercase font-['Space_Grotesk'] tracking-widest">Sistem Arşivi // Market Kayıtları</p>
            </div>
          </div>
          
          <div className="relative group">
            <div className="absolute inset-0 bg-[#39ff14]/5 blur-lg opacity-0 group-focus-within:opacity-100 transition-opacity"></div>
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#39ff14]/40" />
            <input
              type="text"
              value={archiveSearch}
              onChange={(e) => setArchiveSearch(e.target.value)}
              placeholder="WRK-ID, Ürün veya Operatör..."
              className="w-full md:w-80 bg-[#111417] border border-[#3c4b35]/30 pl-10 pr-4 py-3 text-xs text-[#e1e2e7] font-['Space_Grotesk'] placeholder:text-[#baccb0]/20 focus:outline-none focus:border-[#39ff14]/50 transition-all relative z-10"
            />
          </div>
        </div>

        {filteredCompleted.length === 0 ? (
          <div className="p-12 bg-[#1d2023]/20 border border-[#3c4b35]/10 border-dashed rounded-sm">
            <p className="text-[#baccb0]/20 font-['Space_Grotesk'] text-sm uppercase text-center tracking-widest italic">
              {archiveSearch ? 'Arşivde eşleşen kayıt bulunamadı' : 'Operasyon geçmişi temiz'}
            </p>
          </div>
        ) : (
          <div className="relative bg-[#1d2023]/30 backdrop-blur-xl border border-[#3c4b35]/10 overflow-hidden shadow-[0_0_25px_rgba(77,124,255,0.3)]">
            {/* Table Glitch Line */}
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#39ff14]/20 to-transparent"></div>
            
            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-black/40 border-b border-[#3c4b35]/20">
                    <th className="p-4 text-[10px] font-black font-['Space_Grotesk'] text-[#39ff14]/60 uppercase tracking-widest">İşlem_ID</th>
                    <th className="p-4 text-[10px] font-black font-['Space_Grotesk'] text-[#39ff14]/60 uppercase tracking-widest">Başlık // Ürün</th>
                    <th className="p-4 text-[10px] font-black font-['Space_Grotesk'] text-[#39ff14]/60 uppercase tracking-widest">Operatör</th>
                    <th className="p-4 text-[10px] font-black font-['Space_Grotesk'] text-[#39ff14]/60 uppercase tracking-widest">Değer</th>
                    <th className="p-4 text-[10px] font-black font-['Space_Grotesk'] text-[#39ff14]/60 uppercase tracking-widest">Durum</th>
                    <th className="p-4 text-[10px] font-black font-['Space_Grotesk'] text-[#39ff14]/60 uppercase tracking-widest">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#3c4b35]/5 font-['Space_Grotesk']">
                  {filteredCompleted.map((item) => {
                    return (
                      <tr key={item.id} className="hover:bg-[#39ff14]/[0.02] transition-colors group">
                        <td className="p-4">
                          <ListingBadge listingId={item.listing_id} />
                        </td>
                        <td className="p-4">
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-[#e1e2e7] group-hover:text-[#39ff14] transition-colors line-clamp-1">{item.title}</span>
                            <span className="text-[9px] text-[#baccb0]/30 lowercase">sys.archive_v1</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded-full overflow-hidden border border-[#3c4b35]/30">
                              <img src={item.profiles?.avatar_url || `https://ui-avatars.com/api/?name=${item.profiles?.full_name || 'X'}&background=random`} alt="" className="w-full h-full object-cover grayscale" />
                            </div>
                            <span className="text-[11px] text-[#baccb0]/60">{item.profiles?.full_name || 'Anonim'}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="text-xs font-black text-[#e1e2e7]">₺{item.required_balance}</span>
                        </td>
                        <td className="p-4">
                          <span className={`inline-flex px-2 py-0.5 text-[9px] font-black border border-current ${
                            item.status === 'completed' ? 'text-[#39ff14] bg-[#39ff14]/5' :
                            item.status === 'rejected' ? 'text-[#c50015] bg-[#c50015]/5' :
                            'text-yellow-600 bg-yellow-900/10'
                          }`}>
                            {item.status === 'completed' ? 'TAMAMLANDI' : item.status === 'rejected' ? 'İPTAL_EDİLDİ' : 'SÜRESİ_DOLDU'}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-1.5 text-[10px] text-[#baccb0]/30 font-mono">
                            <Calendar size={10} /> {formatDate(item.created_at)}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminMarket;
