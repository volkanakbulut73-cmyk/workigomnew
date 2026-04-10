import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import {
  ChevronLeft, Shield, ShieldCheck, BarChart3, ShoppingBag, FileText, Activity,
  User, MapPin, Calendar, ExternalLink, Loader2, Ban, CheckCircle2
} from 'lucide-react';

/* ═══ Types ═══ */
interface UserProfile {
  id: string;
  full_name: string;
  avatar_url: string | null;
  city: string | null;
  location: string | null;
  role: string | null;
  wallet_balance: number;
  total_earnings: number;
  rating: number;
  iban: string | null;
  referral_code: string | null;
  created_at: string;
}

interface UserTransaction {
  id: string;
  listing_id: string | null;
  listing_title: string;
  amount: number;
  status: string;
  support_percentage: number;
  seeker_id: string;
  supporter_id: string | null;
  created_at: string;
}

interface UserListing {
  id: string;
  listing_id: string | null;
  title: string;
  required_balance: number;
  status: string;
  city: string | null;
  created_at: string;
}

type TabKey = 'overview' | 'transactions' | 'listings' | 'activity';

/* ═══ Sub-components ═══ */
const ListingBadge = ({ listingId }: { listingId: string | null }) => (
  listingId ? (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#39ff14]/10 border border-[#39ff14]/30 text-[#39ff14] text-[10px] font-bold font-['Space_Grotesk'] uppercase tracking-wider shadow-[0_0_8px_rgba(57,255,20,0.15)]">
      {listingId}
    </span>
  ) : <span className="text-[10px] text-[#baccb0]/40 font-mono">—</span>
);

const StatusDot = ({ status }: { status: string }) => {
  const map: Record<string, { color: string; label: string }> = {
    'completed': { color: '#39ff14', label: 'TAMAMLANDI' },
    'cancelled': { color: '#c50015', label: 'İPTAL' },
    'dismissed': { color: '#94a3b8', label: 'RED' },
    'pending': { color: '#f59e0b', label: 'ONAY_BEKLİYOR' },
    'waiting-supporter': { color: '#facc15', label: 'YAYINDA' },
    'waiting-cash-payment': { color: '#3b82f6', label: 'ÖDEME_BEKLENİYOR' },
    'cash-paid': { color: '#06b6d4', label: 'NAKİT_ÖDEME' },
    'qr-uploaded': { color: '#a855f7', label: 'QR_YÜKLEME' },
    'active': { color: '#39ff14', label: 'AKTİF' },
    'expired': { color: '#94a3b8', label: 'SÜRESİ_DOLDU' },
    'rejected': { color: '#c50015', label: 'RED' },
  };
  const c = map[status] || { color: '#baccb0', label: status.toUpperCase() };
  return (
    <div className="flex items-center gap-2">
      <div className="w-1.5 h-1.5" style={{ backgroundColor: c.color, boxShadow: `0 0 5px ${c.color}` }} />
      <span className="text-[10px] font-bold uppercase font-['Space_Grotesk']" style={{ color: c.color }}>{c.label}</span>
    </div>
  );
};

/* ═══ Main Component ═══ */
const AdminUserDetail: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [transactions, setTransactions] = useState<UserTransaction[]>([]);
  const [listings, setListings] = useState<UserListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>('overview');

  useEffect(() => {
    if (userId) fetchUserData(userId);
  }, [userId]);

  const fetchUserData = async (uid: string) => {
    setLoading(true);
    try {
      // Eş zamanlı 3 tablo sorgusu
      const [profileRes, txRes, listingRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', uid).maybeSingle(),
        supabase.from('transactions').select('*').or(`seeker_id.eq.${uid},supporter_id.eq.${uid}`).order('created_at', { ascending: false }),
        supabase.from('swap_listings').select('*').eq('owner_id', uid).order('created_at', { ascending: false }),
      ]);

      if (profileRes.error) throw profileRes.error;
      if (txRes.error) throw txRes.error;
      if (listingRes.error) throw listingRes.error;

      setProfile(profileRes.data);
      setTransactions(txRes.data || []);
      setListings(listingRes.data || []);
    } catch (err) {
      console.error('UserDetail fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  /* ═══ Derived Data ═══ */
  const completedCount = useMemo(() =>
    transactions.filter(t => t.status === 'completed').length
  , [transactions]);

  const trustScore = useMemo(() => {
    if (transactions.length === 0) return 0;
    const ratio = completedCount / transactions.length;
    return Math.round(ratio * 100);
  }, [completedCount, transactions.length]);

  const totalVolume = useMemo(() =>
    transactions.filter(t => t.status === 'completed').reduce((s, t) => s + Number(t.amount), 0)
  , [transactions]);

  const formatCurrency = (v: number) => v.toLocaleString('tr-TR', { minimumFractionDigits: 0 });
  const formatDate = (d: string) => new Date(d).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  const trustColor = trustScore >= 80 ? '#39ff14' : trustScore >= 50 ? '#facc15' : '#c50015';

  /* ═══ TABS ═══ */
  const tabs: { key: TabKey; label: string; icon: React.ReactNode; count?: number }[] = [
    { key: 'overview', label: 'GENEL_BAKIŞ', icon: <User size={14} /> },
    { key: 'transactions', label: 'İŞLEMLER', icon: <BarChart3 size={14} />, count: transactions.length },
    { key: 'listings', label: 'İLANLAR', icon: <ShoppingBag size={14} />, count: listings.length },
    { key: 'activity', label: 'AKTİVİTE', icon: <Activity size={14} /> },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={28} className="animate-spin text-[#39ff14]" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="p-10 text-center">
        <p className="text-[#baccb0] font-['Space_Grotesk'] uppercase">Kullanıcı bulunamadı</p>
        <button onClick={() => navigate('/admin/users')} className="mt-4 text-[#39ff14] text-sm underline">Geri Dön</button>
      </div>
    );
  }

  return (
    <div className="p-10 space-y-8 text-[#e1e2e7]">

      {/* ═══ BACK + HEADER ═══ */}
      <button onClick={() => navigate('/admin/users')} className="flex items-center gap-2 text-[#39ff14] text-xs font-['Space_Grotesk'] tracking-widest uppercase hover:opacity-80 transition-opacity">
        <ChevronLeft size={16} /> KULLANICI_LİSTESİ
      </button>

      {/* ═══ PROFILE CARD + TRUST SCORE ═══ */}
      <div className="grid grid-cols-12 gap-6">
        {/* Profile Info */}
        <div className="col-span-8 bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/15 p-8 flex gap-8 items-start">
          <div className="w-20 h-20 bg-[#191c1f] border-2 border-[#3c4b35]/40 flex items-center justify-center overflow-hidden flex-shrink-0">
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
            ) : (
              <User size={32} className="text-[#baccb0]/40" />
            )}
          </div>
          <div className="flex-1 space-y-4">
            <div>
              <h2 className="text-2xl font-black font-['Space_Grotesk'] text-white uppercase tracking-tight">
                {profile.full_name}
              </h2>
              <div className="flex items-center gap-4 mt-2">
                {profile.city && (
                  <span className="flex items-center gap-1 text-[10px] text-[#baccb0]/60 font-['Space_Grotesk'] uppercase">
                    <MapPin size={10} /> {profile.city}
                  </span>
                )}
                <span className="flex items-center gap-1 text-[10px] text-[#baccb0]/60 font-['Space_Grotesk'] uppercase">
                  <Calendar size={10} /> {formatDate(profile.created_at)}
                </span>
                {profile.role === 'admin' && (
                  <span className="flex items-center gap-1 px-2 py-0.5 bg-[#39ff14]/10 border border-[#39ff14]/30 text-[#39ff14] text-[9px] font-bold font-['Space_Grotesk'] uppercase">
                    <ShieldCheck size={10} /> ADMİN
                  </span>
                )}
              </div>
            </div>
            {/* Mini Stats */}
            <div className="grid grid-cols-4 gap-4 pt-4 border-t border-[#3c4b35]/10">
              <div>
                <span className="text-[9px] font-['Space_Grotesk'] text-[#baccb0]/50 uppercase block">İşlem Sayısı</span>
                <span className="text-lg font-black font-['Space_Grotesk'] text-white">{transactions.length}</span>
              </div>
              <div>
                <span className="text-[9px] font-['Space_Grotesk'] text-[#baccb0]/50 uppercase block">Başarılı</span>
                <span className="text-lg font-black font-['Space_Grotesk'] text-[#39ff14]">{completedCount}</span>
              </div>
              <div>
                <span className="text-[9px] font-['Space_Grotesk'] text-[#baccb0]/50 uppercase block">Toplam Hacim</span>
                <span className="text-lg font-black font-['Space_Grotesk'] text-white">{formatCurrency(totalVolume)} ₺</span>
              </div>
              <div>
                <span className="text-[9px] font-['Space_Grotesk'] text-[#baccb0]/50 uppercase block">İlan Sayısı</span>
                <span className="text-lg font-black font-['Space_Grotesk'] text-white">{listings.length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* GÜVEN_SKORU */}
        <div className="col-span-4 bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/15 p-8 flex flex-col items-center justify-center relative overflow-hidden"
             style={{ clipPath: 'polygon(0 0, 100% 0, 100% 90%, 95% 100%, 0 100%)' }}>
          <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full blur-3xl" style={{ backgroundColor: `${trustColor}10` }} />
          <span className="font-['Space_Grotesk'] text-[10px] tracking-[0.3em] text-[#baccb0] uppercase mb-2">GÜVEN_SKORU</span>
          <span className="text-6xl font-black font-['Space_Grotesk'] relative z-10" style={{ color: trustColor, textShadow: `0 0 20px ${trustColor}40` }}>
            {trustScore}
          </span>
          <span className="text-xs font-['Space_Grotesk'] text-[#baccb0]/60 mt-1 uppercase">/ 100</span>
          <div className="w-full mt-6 h-1.5 bg-[#323539] rounded-full overflow-hidden">
            <div className="h-full transition-all duration-1000 rounded-full" style={{ width: `${trustScore}%`, backgroundColor: trustColor }} />
          </div>
          <div className="flex items-center gap-2 mt-4 text-[10px] font-['Space_Grotesk'] uppercase" style={{ color: trustColor }}>
            {trustScore >= 80 ? <ShieldCheck size={12} /> : trustScore >= 50 ? <Shield size={12} /> : <Ban size={12} />}
            {trustScore >= 80 ? 'GÜVENİLİR' : trustScore >= 50 ? 'ORTA_RİSK' : 'YÜKSEK_RİSK'}
          </div>
        </div>
      </div>

      {/* ═══ OPERATION TABS ═══ */}
      <div className="flex gap-0 border-b border-[#3c4b35]/20">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-6 py-3 text-[10px] font-bold font-['Space_Grotesk'] uppercase tracking-widest transition-all duration-200
              ${activeTab === tab.key
                ? 'text-[#39ff14] border-b-2 border-[#39ff14] bg-[#39ff14]/5'
                : 'text-[#baccb0]/60 hover:text-[#baccb0] hover:bg-[#39ff14]/[0.02]'
              }`}
          >
            {tab.icon}
            {tab.label}
            {tab.count !== undefined && (
              <span className={`ml-1 px-1.5 py-0.5 text-[8px] border ${
                activeTab === tab.key ? 'border-[#39ff14]/30 text-[#39ff14]' : 'border-[#3c4b35]/30 text-[#baccb0]/40'
              }`}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ═══ TAB CONTENT ═══ */}
      <div className="min-h-[300px]">

        {/* ── Tab 1: Genel Bakış ── */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-6 bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/15 p-6 space-y-4">
              <h3 className="font-['Space_Grotesk'] text-[10px] tracking-[0.3em] text-[#39ff14]/60 uppercase flex items-center gap-2">
                <FileText size={12} /> PROFİL_VERİLERİ
              </h3>
              <div className="space-y-3">
                {[
                  ['KULLANICI_ID', profile.id.slice(0, 12) + '...'],
                  ['TAM_AD', profile.full_name],
                  ['KONUM', profile.city || profile.location || '—'],
                  ['ROL', profile.role?.toUpperCase() || 'USER'],
                  ['IBAN', profile.iban || '—'],
                  ['REFERANS_KODU', profile.referral_code || '—'],
                  ['KAYIT_TARİHİ', formatDate(profile.created_at)],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between items-center py-2 border-b border-[#3c4b35]/5">
                    <span className="text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 uppercase tracking-wider">{label}</span>
                    <span className="text-xs font-bold font-['Space_Grotesk'] text-white">{value}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="col-span-6 bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/15 p-6 space-y-4">
              <h3 className="font-['Space_Grotesk'] text-[10px] tracking-[0.3em] text-[#39ff14]/60 uppercase flex items-center gap-2">
                <BarChart3 size={12} /> FİNANSAL_ÖZET
              </h3>
              <div className="space-y-3">
                {[
                  ['CÜZDAN_BAKİYE', `${formatCurrency(profile.wallet_balance)} ₺`],
                  ['TOPLAM_KAZANÇ', `${formatCurrency(profile.total_earnings)} ₺`],
                  ['İŞLEM_HACMİ', `${formatCurrency(totalVolume)} ₺`],
                  ['BAŞARI_ORANI', `${trustScore}%`],
                  ['PUAN', `${profile.rating}`],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between items-center py-2 border-b border-[#3c4b35]/5">
                    <span className="text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 uppercase tracking-wider">{label}</span>
                    <span className="text-xs font-bold font-['Space_Grotesk'] text-white">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Tab 2: İşlemler ── */}
        {activeTab === 'transactions' && (
          <div className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/15 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#191c1f]/50">
                  <th className="px-6 py-4 text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">İŞLEM_ID</th>
                  <th className="px-6 py-4 text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">BAŞLIK</th>
                  <th className="px-6 py-4 text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">ROL</th>
                  <th className="px-6 py-4 text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">TUTAR</th>
                  <th className="px-6 py-4 text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">DURUM</th>
                  <th className="px-6 py-4 text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">TARİH</th>
                  <th className="px-6 py-4 text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">DETAY</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#3c4b35]/5">
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-[#baccb0]/40 font-['Space_Grotesk'] text-sm uppercase">
                      İşlem bulunamadı
                    </td>
                  </tr>
                ) : (
                  transactions.map((t, i) => (
                    <tr key={t.id} className={`hover:bg-[#39ff14]/5 transition-colors ${i % 2 === 1 ? 'bg-[#0c0e12]/30' : ''}`}>
                      <td className="px-6 py-4">
                        <ListingBadge listingId={t.listing_id} />
                      </td>
                      <td className="px-6 py-4 text-xs text-white font-medium max-w-[200px] truncate">
                        {t.listing_title || '—'}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-[9px] font-bold font-['Space_Grotesk'] uppercase px-2 py-0.5 border ${
                          t.seeker_id === userId
                            ? 'border-[#06b6d4]/30 text-[#06b6d4] bg-[#06b6d4]/5'
                            : 'border-[#a855f7]/30 text-[#a855f7] bg-[#a855f7]/5'
                        }`}>
                          {t.seeker_id === userId ? 'SEEKER' : 'SUPPORTER'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs font-bold text-white">
                        {Number(t.amount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                      </td>
                      <td className="px-6 py-4">
                        <StatusDot status={t.status} />
                      </td>
                      <td className="px-6 py-4 text-[10px] text-[#baccb0]/40 font-mono">
                        {formatDate(t.created_at)}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => navigate(`/app/tracker/${t.id}`)}
                          className="flex items-center gap-1 text-[10px] text-[#39ff14] font-['Space_Grotesk'] uppercase hover:underline"
                        >
                          <ExternalLink size={10} /> GİT
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* ── Tab 3: İlanlar ── */}
        {activeTab === 'listings' && (
          <div className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/15 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#191c1f]/50">
                  <th className="px-6 py-4 text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">İLAN_ID</th>
                  <th className="px-6 py-4 text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">BAŞLIK</th>
                  <th className="px-6 py-4 text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">TUTAR</th>
                  <th className="px-6 py-4 text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">KONUM</th>
                  <th className="px-6 py-4 text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">DURUM</th>
                  <th className="px-6 py-4 text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">TARİH</th>
                  <th className="px-6 py-4 text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">DETAY</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#3c4b35]/5">
                {listings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-[#baccb0]/40 font-['Space_Grotesk'] text-sm uppercase">
                      İlan bulunamadı
                    </td>
                  </tr>
                ) : (
                  listings.map((l, i) => (
                    <tr key={l.id} className={`hover:bg-[#39ff14]/5 transition-colors ${i % 2 === 1 ? 'bg-[#0c0e12]/30' : ''}`}>
                      <td className="px-6 py-4">
                        <ListingBadge listingId={l.listing_id} />
                      </td>
                      <td className="px-6 py-4 text-xs text-white font-medium max-w-[200px] truncate">
                        {l.title}
                      </td>
                      <td className="px-6 py-4 text-xs font-bold text-white">
                        {Number(l.required_balance).toLocaleString('tr-TR')} ₺
                      </td>
                      <td className="px-6 py-4 text-xs text-[#baccb0]/60">
                        {l.city || '—'}
                      </td>
                      <td className="px-6 py-4">
                        <StatusDot status={l.status} />
                      </td>
                      <td className="px-6 py-4 text-[10px] text-[#baccb0]/40 font-mono">
                        {formatDate(l.created_at)}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => navigate(`/app/market/${l.id}`)}
                          className="flex items-center gap-1 text-[10px] text-[#39ff14] font-['Space_Grotesk'] uppercase hover:underline"
                        >
                          <ExternalLink size={10} /> GİT
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* ── Tab 4: Aktivite ── */}
        {activeTab === 'activity' && (
          <div className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/15 p-8 space-y-4">
            <h3 className="font-['Space_Grotesk'] text-[10px] tracking-[0.3em] text-[#39ff14]/60 uppercase flex items-center gap-2">
              <Activity size={12} /> AKTİVİTE_ZAMAN_ÇİZELGESİ
            </h3>
            <div className="space-y-0 relative">
              <div className="absolute left-[11px] top-4 bottom-4 w-[2px] bg-[#3c4b35]/20" />
              {[...transactions, ...listings.map(l => ({ ...l, amount: l.required_balance, listing_title: l.title, seeker_id: userId!, supporter_id: null }))]
                .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                .slice(0, 20)
                .map((item, i) => {
                  const isTx = 'seeker_id' in item && 'supporter_id' in item && !('required_balance' in item);
                  return (
                    <div key={`${item.id}-${i}`} className="flex gap-4 py-3 pl-0 relative">
                      <div className="w-6 h-6 bg-[#191c1f] border border-[#3c4b35]/30 flex items-center justify-center flex-shrink-0 z-10">
                        {isTx ? <BarChart3 size={10} className="text-[#39ff14]" /> : <ShoppingBag size={10} className="text-[#06b6d4]" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-white">
                            {isTx ? 'İşlem' : 'İlan'}: {('listing_title' in item ? item.listing_title : '') || '—'}
                          </span>
                          <StatusDot status={item.status} />
                        </div>
                        <div className="flex items-center gap-4 mt-1">
                          <span className="text-[10px] text-[#baccb0]/40 font-mono">{formatDate(item.created_at)}</span>
                          <span className="text-[10px] font-bold text-[#baccb0]/60">{formatCurrency(Number(item.amount))} ₺</span>
                          {'listing_id' in item && item.listing_id && <ListingBadge listingId={item.listing_id} />}
                        </div>
                      </div>
                    </div>
                  );
                })}
              {transactions.length === 0 && listings.length === 0 && (
                <p className="text-[#baccb0]/40 font-['Space_Grotesk'] text-sm uppercase text-center py-8">Aktivite bulunamadı</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Decorative */}
      <div className="fixed bottom-0 right-0 p-4 opacity-[0.04] pointer-events-none select-none">
        <span className="font-['Space_Grotesk'] text-8xl font-black text-white">02</span>
      </div>
    </div>
  );
};

export default AdminUserDetail;
