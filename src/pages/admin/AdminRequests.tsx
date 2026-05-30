import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { User, CheckCircle, XCircle, Loader2, Search, Radio, ShieldAlert, Calendar, History } from 'lucide-react';

interface TalepItem {
  id: string;
  listing_id: string | null;
  seeker_id: string;
  supporter_id: string | null;
  amount: number;
  listing_title: string;
  status: string;
  support_percentage: number;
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

const StatusBadge = ({ status }: { status: string }) => {
  const config: Record<string, { bg: string; text: string; label: string }> = {
    'pending': { bg: 'bg-orange-500/10 border-orange-500/30', text: 'text-orange-400', label: 'ONAY_BEKLİYOR' },
    'waiting-supporter': { bg: 'bg-yellow-500/10 border-yellow-500/30', text: 'text-yellow-400', label: 'YAYINDA' },
    'waiting-cash-payment': { bg: 'bg-blue-500/10 border-blue-500/30', text: 'text-blue-400', label: 'ÖDEME_BEKLENİYOR' },
    'cash-paid': { bg: 'bg-cyan-500/10 border-cyan-500/30', text: 'text-cyan-400', label: 'NAKİT_ÖDEME' },
    'qr-uploaded': { bg: 'bg-purple-500/10 border-purple-500/30', text: 'text-purple-400', label: 'QR_YÜKLEME' },
    'completed': { bg: 'bg-[#39ff14]/10 border-[#39ff14]/30', text: 'text-[#39ff14]', label: 'TAMAMLANDI' },
    'cancelled': { bg: 'bg-[#c50015]/10 border-[#c50015]/30', text: 'text-[#c50015]', label: 'İPTAL' },
    'dismissed': { bg: 'bg-slate-500/10 border-slate-500/30', text: 'text-slate-400', label: 'REDDEDİLDİ' },
  };
  const c = config[status] || config['waiting-supporter'];
  return (
    <span className={`inline-flex items-center px-2 py-0.5 border text-[9px] font-bold font-['Space_Grotesk'] uppercase tracking-wider ${c.bg} ${c.text}`}>
      {c.label}
    </span>
  );
};

const AdminRequests: React.FC = () => {
  const [transactions, setTransactions] = useState<TalepItem[]>([]);
  const [archiveData, setArchiveData] = useState<TalepItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [archiveSearch, setArchiveSearch] = useState('');

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      // Aktif talepler (transactions tablosundan — FK ilişkisi mevcut)
      const { data, error } = await supabase
        .from('transactions')
        .select('*, profiles:seeker_id(full_name, avatar_url)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setTransactions(data || []);

      // Arşiv (transactions_archive tablosundan — FK ilişkisi YOK, join yapılamaz)
      const { data: archiveRows, error: archiveError } = await supabase
        .from('transactions_archive')
        .select('*')
        .order('created_at', { ascending: false });
      if (archiveError) throw archiveError;

      // Arşiv kayıtları için profil isimlerini ayrı çek
      const seekerIds = [...new Set((archiveRows || []).map((r: TalepItem) => r.seeker_id).filter(Boolean))];
      let profileMap: Record<string, { full_name: string; avatar_url: string }> = {};
      if (seekerIds.length > 0) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, full_name, avatar_url')
          .in('id', seekerIds);
        if (profiles) {
          profileMap = Object.fromEntries(profiles.map((p: { id: string; full_name: string; avatar_url: string }) => [p.id, { full_name: p.full_name, avatar_url: p.avatar_url }]));
        }
      }

      // Profil bilgilerini arşiv satırlarına ekle
      const enrichedArchive = (archiveRows || []).map((row: TalepItem) => ({
        ...row,
        profiles: profileMap[row.seeker_id] || null
      }));
      setArchiveData(enrichedArchive);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await supabase.from('transactions').update({ status: 'waiting-supporter' }).eq('id', id);
      fetchAll();
    } catch (err) { console.error(err); }
  };

  const handleReject = async (id: string) => {
    try {
      await supabase.from('transactions').update({ status: 'dismissed' }).eq('id', id);
      fetchAll();
    } catch (err) { console.error(err); }
  };

  const isExpired = (t: TalepItem) => {
    if (!t.expiry_date) return false;
    return new Date(t.expiry_date) < new Date() && t.status === 'waiting-supporter';
  };

  const pending = transactions.filter(t => t.status === 'pending' && !isExpired(t));
  const active = transactions.filter(t => ['waiting-supporter', 'waiting-cash-payment', 'cash-paid', 'qr-uploaded'].includes(t.status));

  const filteredCompleted = archiveSearch.trim()
    ? archiveData.filter(t =>
        t.listing_title?.toLowerCase().includes(archiveSearch.toLowerCase()) ||
        t.listing_id?.toLowerCase().includes(archiveSearch.toLowerCase()) ||
        t.profiles?.full_name?.toLowerCase().includes(archiveSearch.toLowerCase())
      )
    : archiveData;

  const formatDate = (d: string) => new Date(d).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={28} className="animate-spin text-[#39ff14]" />
      </div>
    );
  }

  return (
    <div className="p-10 flex flex-col gap-10 text-[#e1e2e7]">

      {/* ═══════ SECTION 1: ONAY VİTRİNİ (Pending) ═══════ */}
      <section>
        <div className="flex items-center gap-2 mb-6">
          <ShieldAlert size={16} className="text-yellow-400" />
          <h3 className="font-['Space_Grotesk'] font-bold text-sm text-[#e1e2e7] uppercase tracking-widest">Onay Vitrini</h3>
          <span className="text-[9px] font-['Space_Grotesk'] text-yellow-400 border border-yellow-400/20 px-2 py-0.5 uppercase">{pending.length} Talep</span>
        </div>

        {pending.length === 0 ? (
          <div className="p-10 bg-[#1d2023]/40 border border-[#3c4b35]/20 border-dashed rounded-lg flex flex-col items-center justify-center gap-3">
             <CheckCircle size={32} className="text-[#39ff14]/20" />
             <p className="text-[#baccb0]/40 font-['Space_Grotesk'] text-sm uppercase tracking-wide">Bekleyen işlem bulunmuyor</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {pending.map((t) => (
              <div key={t.id} className="bg-[#1d2023]/80 backdrop-blur-xl border-l-4 border-l-yellow-500 border-r border-y border-white/5 p-6 group transition-all hover:bg-[#1d2023]">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center">
                      <User size={16} className="text-yellow-400" />
                    </div>
                    <div>
                      <span className="text-[#e1e2e7] font-bold text-sm block">{(t.profiles as { full_name: string })?.full_name || 'Anonim'}</span>
                      <div className="mt-0.5 flex items-center gap-2">
                        <span className="text-[9px] text-[#baccb0]/40 font-mono tracking-tighter uppercase">{formatDate(t.created_at)}</span>
                        <ListingBadge listingId={t.listing_id} />
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <ListingBadge listingId={t.listing_id} />
                    <p className="text-xl font-black text-[#e1e2e7] font-['Space_Grotesk'] mt-1">₺{Number(t.amount).toLocaleString('tr-TR')}</p>
                  </div>
                </div>
                <p className="text-sm text-[#baccb0]/70 mb-5 line-clamp-2 px-1 border-l border-white/5">{t.listing_title}</p>
                <div className="flex gap-2">
                  <button onClick={() => handleApprove(t.id)} className="flex-1 flex items-center justify-center gap-1.5 py-3 text-[10px] font-['Space_Grotesk'] font-bold uppercase tracking-wider text-[#39ff14] border border-[#39ff14]/30 hover:bg-[#39ff14]/10 transition-all">
                    <CheckCircle size={14} /> ONAYLA
                  </button>
                  <button onClick={() => handleReject(t.id)} className="flex items-center justify-center px-4 py-3 text-[#c50015] border border-[#c50015]/30 hover:bg-[#c50015]/10 transition-all">
                    <XCircle size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ═══════ SECTION 2: AKTİF TAKASLAR ═══════ */}
      <section>
        <div className="flex items-center gap-2 mb-6">
          <Radio size={16} className="text-[#39ff14] animate-pulse" />
          <h3 className="font-['Space_Grotesk'] font-bold text-sm text-[#e1e2e7] uppercase tracking-widest">Aktif Takaslar</h3>
          <span className="text-[9px] font-['Space_Grotesk'] text-[#39ff14] border border-[#39ff14]/20 px-2 py-0.5 uppercase">{active.length} İşlem</span>
        </div>

        {active.length === 0 ? (
          <div className="p-6 bg-[#1d2023]/60 border border-[#3c4b35]/20 border-dashed rounded-lg">
            <p className="text-[#baccb0]/40 font-['Space_Grotesk'] text-sm uppercase text-center">Aktif döngü bulunmuyor</p>
          </div>
        ) : (
          <div className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/20 overflow-hidden shadow-[0_0_20px_rgba(77,124,255,0.2)]">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[#3c4b35]/20 bg-black/20">
                  <th className="p-4 text-[10px] font-black font-['Space_Grotesk'] text-[#baccb0]/50 uppercase tracking-widest">Operatör</th>
                  <th className="p-4 text-[10px] font-black font-['Space_Grotesk'] text-[#baccb0]/50 uppercase tracking-widest">İlan // Talep</th>
                  <th className="p-4 text-[10px] font-black font-['Space_Grotesk'] text-[#baccb0]/50 uppercase tracking-widest">Tutar</th>
                  <th className="p-4 text-[10px] font-black font-['Space_Grotesk'] text-[#baccb0]/50 uppercase tracking-widest">Durum</th>
                  <th className="p-4 text-[10px] font-black font-['Space_Grotesk'] text-[#baccb0]/50 uppercase tracking-widest">Log</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {active.map((t) => (
                  <tr key={t.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="p-4 text-sm text-[#e1e2e7] font-medium font-['Space_Grotesk']">{(t.profiles as { full_name: string })?.full_name || 'Anonim'}</td>
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span className="text-sm text-[#baccb0] line-clamp-1">{t.listing_title}</span>
                        <div className="mt-1"><ListingBadge listingId={t.listing_id} /></div>
                      </div>
                    </td>
                    <td className="p-4 text-sm font-bold text-[#39ff14] font-['Space_Grotesk']">₺{Number(t.amount).toLocaleString('tr-TR')}</td>
                    <td className="p-4"><StatusBadge status={t.status} /></td>
                    <td className="p-4 text-[10px] text-[#baccb0]/40 font-mono tracking-tighter">{formatDate(t.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ═══════ SECTION 3: OPERASYON GEÇMİŞİ (Table View) ═══════ */}
      <section className="mt-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#1d2023] border border-[#3c4b35]/20 flex items-center justify-center">
              <History size={20} className="text-[#39ff14]" />
            </div>
            <div>
              <h3 className="font-['Space_Grotesk'] font-bold text-lg text-[#e1e2e7] uppercase tracking-tighter">Operasyon Geçmişi</h3>
              <p className="text-[10px] text-[#baccb0]/40 uppercase font-['Space_Grotesk'] tracking-widest">Sistem Arşivi // P2P Logları</p>
            </div>
          </div>
          
          <div className="relative group">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#39ff14]/40" />
            <input
              type="text"
              value={archiveSearch}
              onChange={(e) => setArchiveSearch(e.target.value)}
              placeholder="WRK-ID, İsim veya Tutar..."
              className="w-full md:w-80 bg-[#111417] border border-[#3c4b35]/30 pl-10 pr-4 py-3 text-xs text-[#e1e2e7] font-['Space_Grotesk'] placeholder:text-[#baccb0]/20 focus:outline-none focus:border-[#39ff14]/50 transition-all"
            />
          </div>
        </div>

        {filteredCompleted.length === 0 ? (
          <div className="p-12 bg-[#1d2023]/20 border border-[#3c4b35]/10 border-dashed rounded-sm">
            <p className="text-[#baccb0]/20 font-['Space_Grotesk'] text-sm uppercase text-center tracking-widest italic">
              {archiveSearch ? 'Arşivde eşleşen kayıt bulunamadı' : 'Geçmiş kayıt bulunmuyor'}
            </p>
          </div>
        ) : (
          <div className="relative bg-[#1d2023]/30 backdrop-blur-xl border border-[#3c4b35]/10 overflow-hidden shadow-[0_0_25px_rgba(77,124,255,0.3)]">
            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-black/40 border-b border-[#3c4b35]/20">
                    <th className="p-4 text-[10px] font-black font-['Space_Grotesk'] text-[#39ff14]/60 uppercase tracking-widest">İşlem_ID</th>
                    <th className="p-4 text-[10px] font-black font-['Space_Grotesk'] text-[#39ff14]/60 uppercase tracking-widest">Kullanıcı</th>
                    <th className="p-4 text-[10px] font-black font-['Space_Grotesk'] text-[#39ff14]/60 uppercase tracking-widest">Tutar</th>
                    <th className="p-4 text-[10px] font-black font-['Space_Grotesk'] text-[#39ff14]/60 uppercase tracking-widest">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#3c4b35]/5 font-['Space_Grotesk']">
                  {filteredCompleted.map((t) => (
                    <tr key={t.id} className="hover:bg-[#39ff14]/[0.02] transition-colors group">
                      <td className="p-4">
                        <ListingBadge listingId={t.listing_id} />
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                           <div className="w-5 h-5 rounded-full overflow-hidden border border-[#3c4b35]/30">
                              <img src={(t.profiles as { avatar_url?: string })?.avatar_url || `https://ui-avatars.com/api/?name=${(t.profiles as { full_name: string })?.full_name || 'X'}&background=random`} alt="" className="w-full h-full object-cover grayscale" />
                            </div>
                          <span className="text-[11px] text-[#baccb0]/60">{(t.profiles as { full_name: string })?.full_name || 'Anonim'}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="text-xs font-black text-[#e1e2e7]">₺{Number(t.amount).toLocaleString('tr-TR')}</span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1.5 text-[10px] text-[#baccb0]/30 font-mono">
                          <Calendar size={10} /> {formatDate(t.created_at)}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminRequests;
