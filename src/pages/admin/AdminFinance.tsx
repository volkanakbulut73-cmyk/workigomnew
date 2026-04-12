import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import {
  BarChart3, Download, Filter,
  Shield, Clock, Users, Landmark, AlertTriangle, Loader2
} from 'lucide-react';

interface ArchiveItem {
  id: string;
  listing_id: string | null;
  seeker_id: string;
  supporter_id: string | null;
  amount: number;
  listing_title: string;
  status: string;
  support_percentage: number;
  created_at: string;
  archived_at: string;
  profiles?: { full_name: string } | null;
}

const AdminFinance: React.FC = () => {
  const [archive, setArchive] = useState<ArchiveItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [userCount, setUserCount] = useState(0);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Arşiv verileri (FK ilişkisi yok, join yapılamaz)
      const { data, error } = await supabase
        .from('transactions_archive')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;

      // Profil isimlerini ayrı çek
      const seekerIds = [...new Set((data || []).map((r: ArchiveItem) => r.seeker_id).filter(Boolean))];
      let profileMap: Record<string, { full_name: string }> = {};
      if (seekerIds.length > 0) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, full_name')
          .in('id', seekerIds);
        if (profiles) {
          profileMap = Object.fromEntries(profiles.map((p: { id: string; full_name: string }) => [p.id, { full_name: p.full_name }]));
        }
      }

      const enriched = (data || []).map((row: ArchiveItem) => ({
        ...row,
        profiles: profileMap[row.seeker_id] || null
      }));
      setArchive(enriched);

      const { count } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });
      setUserCount(count || 0);
    } catch (err) {
      console.error('Finance fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  // ═══ Hesaplamalar ═══
  const completedTx = archive.filter(t => t.status === 'completed');
  const totalTransferAmount = completedTx.reduce((sum, t) => sum + Number(t.amount), 0);
  const supporterPayments = completedTx.reduce((sum, t) => {
    const pct = Number(t.support_percentage) || 0;
    return sum + (Number(t.amount) * (pct / 100));
  }, 0);
  const netCommission = completedTx.reduce((sum, t) => {
    const pct = Number(t.support_percentage) || 0;
    if (pct === 100) return sum;
    return sum + (Number(t.amount) * 0.12);
  }, 0);

  // Aylık
  const now = new Date();
  const monthlyTx = completedTx.filter(t => {
    const d = new Date(t.archived_at || t.created_at);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const monthlyEarnings = monthlyTx.reduce((sum, t) => sum + Number(t.amount), 0);
  const monthlyTarget = 350000;
  const monthlyPercent = monthlyTarget > 0 ? Math.min(Math.round((monthlyEarnings / monthlyTarget) * 100), 100) : 0;

  const pendingVerification = archive.filter(t => t.status === 'cancelled' || t.status === 'dismissed').length;

  const formatCurrency = (v: number) => v.toLocaleString('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  const formatDate = (d: string) => new Date(d).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  const getStatusConfig = (status: string) => {
    const map: Record<string, { color: string; shadow: string; label: string }> = {
      'completed': { color: '#39ff14', shadow: '0 0 5px #39ff14', label: 'TAMAMLANDI' },
      'cancelled': { color: '#c50015', shadow: '0 0 5px #c50015', label: 'İPTAL' },
      'dismissed': { color: '#94a3b8', shadow: '0 0 5px rgba(148,163,184,0.5)', label: 'REDDEDİLDİ' },
    };
    return map[status] || { color: '#facc15', shadow: '0 0 5px rgba(250,204,21,0.5)', label: status.toUpperCase() };
  };

  const getTypeBadge = (t: ArchiveItem) => {
    if (t.support_percentage === 100) return 'DESTEK';
    if (t.support_percentage > 0) return 'KOMİSYON';
    return 'TRANSFER';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={28} className="animate-spin text-[#39ff14]" />
      </div>
    );
  }

  return (
    <div className="p-10 space-y-10 text-[#e1e2e7]">

      {/* ═══ TOP STATS (Asymmetric Layout) ═══ */}
      <div className="grid grid-cols-12 gap-6">

        {/* Stat 1: Total Transfer Amount */}
        <div className="col-span-4 bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/15 p-6 flex flex-col justify-between min-h-[160px]"
             style={{ clipPath: 'polygon(0 0, 100% 0, 100% 90%, 95% 100%, 0 100%)' }}>
          <div>
            <span className="font-['Space_Grotesk'] text-[10px] tracking-[0.3em] text-[#baccb0] uppercase">
              Toplam Transfer Tutarı
            </span>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-black font-['Space_Grotesk'] text-white" style={{ textShadow: '0 0 10px rgba(57,255,20,0.4)' }}>
                {formatCurrency(totalTransferAmount)}
              </span>
              <span className="text-sm font-['Space_Grotesk'] text-[#39ff14]">TL</span>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <div className="flex gap-1">
              <div className="w-1 h-3 bg-[#39ff14]" />
              <div className="w-1 h-3 bg-[#39ff14]/50" />
              <div className="w-1 h-3 bg-[#39ff14]/20" />
            </div>
            <span className="text-[10px] font-['Space_Grotesk'] text-[#39ff14]/60">CANLI_VERİ</span>
          </div>
        </div>

        {/* Stat 2: Supporter Payments */}
        <div className="col-span-4 bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/15 p-6 flex flex-col justify-between min-h-[160px] border-l-2 border-l-[#39ff14]/20">
          <div>
            <span className="font-['Space_Grotesk'] text-[10px] tracking-[0.3em] text-[#baccb0] uppercase">
              Supporter Ödemeleri
            </span>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-black font-['Space_Grotesk'] text-white">
                {formatCurrency(supporterPayments)}
              </span>
              <span className="text-sm font-['Space_Grotesk'] text-[#39ff14]">TL</span>
            </div>
          </div>
          <div className="text-[10px] font-['Space_Grotesk'] text-[#c3c6cf]/40 italic">
            DAĞITIM_TAHMİN_0.8s
          </div>
        </div>

        {/* Stat 3: Net Commission */}
        <div className="col-span-4 bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/15 p-6 flex flex-col justify-between min-h-[160px] bg-[#39ff14]/[0.03]">
          <div>
            <span className="font-['Space_Grotesk'] text-[10px] tracking-[0.3em] text-[#baccb0] uppercase">
              Net Komisyon
            </span>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-black font-['Space_Grotesk'] text-[#39ff14]">
                {formatCurrency(netCommission)}
              </span>
              <span className="text-sm font-['Space_Grotesk'] text-white/50">TL</span>
            </div>
          </div>
          <div className="w-full bg-[#282a2e] h-1 overflow-hidden">
            <div className="bg-[#39ff14] h-full transition-all duration-1000"
                 style={{ width: `${totalTransferAmount > 0 ? Math.round((netCommission / totalTransferAmount) * 100) : 0}%` }} />
          </div>
        </div>
      </div>

      {/* ═══ MAIN DATA GRID ═══ */}
      <div className="grid grid-cols-12 gap-8 items-start">

        {/* ── Recent Financial Transactions Table (8 col) ── */}
        <div className="col-span-8 bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/15 overflow-hidden">
          <div className="px-8 py-6 flex justify-between items-center border-b border-[#3c4b35]/10">
            <h3 className="font-['Space_Grotesk'] font-bold text-sm tracking-widest text-white flex items-center gap-3">
              <BarChart3 size={16} className="text-[#39ff14]" />
              SON_FİNANSAL_İŞLEMLER
            </h3>
            <div className="flex gap-2">
              <button className="px-4 py-1 text-[10px] font-bold font-['Space_Grotesk'] border border-[#3c4b35]/30 hover:border-[#39ff14]/50 transition-colors uppercase text-[#baccb0]">
                <Filter size={10} className="inline mr-1" /> Filtre
              </button>
              <button className="px-4 py-1 text-[10px] font-bold font-['Space_Grotesk'] border border-[#3c4b35]/30 hover:border-[#39ff14]/50 transition-colors uppercase text-[#baccb0]">
                <Download size={10} className="inline mr-1" /> Dışa Aktar
              </button>
            </div>
          </div>
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#191c1f]/50">
                  <th className="px-8 py-4 text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">ID</th>
                  <th className="px-8 py-4 text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">Kullanıcı</th>
                  <th className="px-8 py-4 text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">Tutar</th>
                  <th className="px-8 py-4 text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">Tür</th>
                  <th className="px-8 py-4 text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">Durum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#3c4b35]/5">
                {archive.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-8 py-12 text-center text-[#baccb0]/40 font-['Space_Grotesk'] text-sm uppercase">
                      Finansal işlem bulunamadı
                    </td>
                  </tr>
                ) : (
                  archive.slice(0, 10).map((t, i) => {
                    const sc = getStatusConfig(t.status);
                    return (
                      <tr key={t.id}
                          className={`hover:bg-[#39ff14]/5 transition-colors ${i % 2 === 1 ? 'bg-[#0c0e12]/30' : ''}`}>
                        <td className="px-8 py-5 text-xs font-mono text-[#baccb0]">
                          {t.listing_id || t.id.slice(0, 8)}
                        </td>
                        <td className="px-8 py-5">
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-white">
                              {(t.profiles as { full_name: string })?.full_name || 'Anonim'}
                            </span>
                            <span className="text-[10px] text-[#baccb0]/50">
                              {t.listing_title || '—'}
                            </span>
                          </div>
                        </td>
                        <td className="px-8 py-5 text-xs font-bold text-white">
                          {Number(t.amount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} TL
                        </td>
                        <td className="px-8 py-5">
                          <span className="px-2 py-0.5 text-[9px] font-bold font-['Space_Grotesk'] bg-[#1d2023] uppercase border border-[#3c4b35]/20 text-[#baccb0]">
                            {getTypeBadge(t)}
                          </span>
                        </td>
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5" style={{ backgroundColor: sc.color, boxShadow: sc.shadow }} />
                            <span className="text-[10px] font-bold uppercase" style={{ color: sc.color }}>
                              {sc.label}
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Monthly Earnings Widget (4 col) ── */}
        <div className="col-span-4 space-y-6">
          <div className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/15 p-8 relative overflow-hidden">
            {/* Abstract BG glow */}
            <div className="absolute -right-10 -top-10 w-40 h-40 bg-[#39ff14]/5 rounded-full blur-3xl" />

            <h3 className="font-['Space_Grotesk'] text-[10px] tracking-[0.3em] text-[#baccb0] uppercase mb-8">
              Aylık Kazanç
            </h3>

            <div className="relative z-10">
              <span className="text-5xl font-black font-['Space_Grotesk'] text-white block leading-none">
                {formatCurrency(monthlyEarnings)}
              </span>
              <span className="text-sm font-bold text-[#39ff14] tracking-widest uppercase mt-2 block">
                TL_TOPLAM_AGREGA
              </span>
            </div>

            <div className="mt-10 space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-[10px] font-['Space_Grotesk'] text-[#baccb0]/70 uppercase">Hedef Hızı</span>
                <span className="text-xs font-bold text-white">{monthlyPercent}%</span>
              </div>
              <div className="h-1.5 w-full bg-[#323539] rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#2ae500] to-[#39ff14] transition-all duration-1000"
                     style={{ width: `${monthlyPercent}%` }} />
              </div>
              <div className="flex justify-between text-[9px] font-mono text-[#baccb0]/40">
                <span>0</span>
                <span>{formatCurrency(monthlyTarget)}_TGT</span>
              </div>
            </div>

            <button className="w-full mt-8 py-3 bg-[#39ff14] text-[#022100] font-['Space_Grotesk'] font-bold text-xs uppercase tracking-widest hover:brightness-110 transition-all flex items-center justify-center gap-2">
              <Download size={14} />
              FİNANSAL_RAPOR_OLUŞTUR
            </button>
          </div>

          {/* Quick Action Card */}
          {pendingVerification > 0 && (
            <div className="bg-[#282a2e]/40 backdrop-blur-xl border border-[#3c4b35]/15 p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-2 bg-[#c50015]/10 border border-[#c50015]/20">
                  <AlertTriangle size={18} className="text-[#c50015]" />
                </div>
                <div>
                  <h4 className="text-[10px] font-bold font-['Space_Grotesk'] text-white uppercase tracking-wider">
                    İptal/Red İşlemler
                  </h4>
                  <p className="text-[10px] text-[#baccb0]/60">
                    {pendingVerification} işlem inceleme bekliyor
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ═══ BOTTOM DATA VISUALIZER ═══ */}
      <div className="grid grid-cols-4 gap-6">
        <div className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/15 p-6 flex items-center gap-6">
          <div className="w-12 h-12 bg-[#1d2023] flex items-center justify-center">
            <Landmark size={20} className="text-[#baccb0]" />
          </div>
          <div>
            <span className="text-[9px] font-['Space_Grotesk'] text-[#baccb0]/60 block uppercase">Operasyonel Banka</span>
            <span className="text-xs font-bold text-white">MERKEZ_GATEWAY_01</span>
          </div>
        </div>
        <div className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/15 p-6 flex items-center gap-6">
          <div className="w-12 h-12 bg-[#1d2023] flex items-center justify-center">
            <Shield size={20} className="text-[#baccb0]" />
          </div>
          <div>
            <span className="text-[9px] font-['Space_Grotesk'] text-[#baccb0]/60 block uppercase">Güvenlik Durumu</span>
            <span className="text-xs font-bold text-[#39ff14]">ENCRYPTED_SSL_V3</span>
          </div>
        </div>
        <div className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/15 p-6 flex items-center gap-6">
          <div className="w-12 h-12 bg-[#1d2023] flex items-center justify-center">
            <Clock size={20} className="text-[#baccb0]" />
          </div>
          <div>
            <span className="text-[9px] font-['Space_Grotesk'] text-[#baccb0]/60 block uppercase">Son Denetim</span>
            <span className="text-xs font-bold text-white uppercase">{formatDate(new Date().toISOString())}</span>
          </div>
        </div>
        <div className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/15 p-6 flex items-center gap-6">
          <div className="w-12 h-12 bg-[#1d2023] flex items-center justify-center">
            <Users size={20} className="text-[#baccb0]" />
          </div>
          <div>
            <span className="text-[9px] font-['Space_Grotesk'] text-[#baccb0]/60 block uppercase">Aktif Hesaplar</span>
            <span className="text-xs font-bold text-white uppercase">{userCount.toLocaleString('tr-TR')}_KULLANICI</span>
          </div>
        </div>
      </div>

      {/* Decorative */}
      <div className="fixed bottom-0 right-0 p-4 opacity-[0.04] pointer-events-none select-none">
        <span className="font-['Space_Grotesk'] text-8xl font-black text-white">05</span>
      </div>
    </div>
  );
};

export default AdminFinance;
