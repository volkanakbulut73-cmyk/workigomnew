import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { MapPin, Clock, Wallet, User, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Navigate } from 'react-router-dom';

interface PendingTransaction {
  id: string;
  seeker_id: string;
  amount: number;
  listing_title: string;
  city: string | null;
  district: string | null;
  status: string;
  created_at: string;
  profiles?: { full_name: string; avatar_url: string } | null;
}

const AdminRequests: React.FC = () => {
  const { profile, isLoading: authLoading } = useAuth();
  const [requests, setRequests] = useState<PendingTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && profile?.role === 'admin') {
      fetchRequests();
    }
  }, [authLoading, profile]);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*, profiles!seeker_id(full_name, avatar_url)')
        .in('status', ['waiting-supporter', 'waiting-cash-payment'])
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRequests(data || []);
    } catch (err) {
      console.error('Admin Requests fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('tr-TR', {
      day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  if (authLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-[#39ff14]/60 gap-4">
        <div className="w-8 h-8 border-4 border-[#39ff14]/20 border-t-[#39ff14] rounded-full animate-spin"></div>
        <span className="text-[10px] font-['Space_Grotesk'] font-bold tracking-[0.3em] uppercase">Yetki Kontrolü...</span>
      </div>
    );
  }

  if (profile?.role !== 'admin') {
    return <Navigate to="/app" replace />;
  }

  return (
    <div className="p-10 flex flex-col gap-8 text-[#e1e2e7]">
      <div className="flex flex-col gap-2">
        <span className="text-[10px] font-['Space_Grotesk'] tracking-[0.4em] text-[#39ff14]/60 uppercase">Güvenlik Segmenti // Talepler</span>
        <h2 className="text-3xl font-['Space_Grotesk'] font-bold text-[#e1e2e7] uppercase tracking-tight">Sistem Talepleri</h2>
        <p className="text-[#baccb0]/60 font-['Space_Grotesk'] text-xs uppercase tracking-wider">
          Aktif talep sayısı: <span className="text-[#39ff14] font-bold">{requests.length}</span>
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={28} className="animate-spin text-[#39ff14]" />
        </div>
      ) : requests.length === 0 ? (
        <div className="p-6 bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/20">
          <p className="text-[#baccb0] font-['Space_Grotesk'] text-sm uppercase">Şu anda bekleyen talep bulunmamaktadır.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {requests.map((req) => (
            <div
              key={req.id}
              className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/20 p-5 flex flex-col gap-4 hover:border-[#39ff14]/30 transition-all duration-300 group"
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#39ff14]/10 border border-[#39ff14]/20 flex items-center justify-center">
                    <User size={16} className="text-[#39ff14]" />
                  </div>
                  <div>
                    <p className="text-[#e1e2e7] font-['Space_Grotesk'] font-bold text-sm uppercase">
                      {(req.profiles as any)?.full_name || 'Anonim'}
                    </p>
                    <p className="text-[#baccb0]/50 font-['Space_Grotesk'] text-[10px] uppercase tracking-wider">
                      {req.id.slice(0, 8)}...
                    </p>
                  </div>
                </div>
                <span className={`px-2 py-1 text-[9px] font-['Space_Grotesk'] font-bold uppercase tracking-wider border ${
                  req.status === 'waiting-supporter'
                    ? 'text-amber-400 border-amber-400/30 bg-amber-400/5'
                    : 'text-cyan-400 border-cyan-400/30 bg-cyan-400/5'
                }`}>
                  {req.status === 'waiting-supporter' ? 'BEKLEMEDE' : 'EŞLEŞTİ'}
                </span>
              </div>

              {/* Content */}
              <div className="space-y-2">
                <p className="text-[#baccb0] font-['Space_Grotesk'] text-xs">{req.listing_title}</p>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <Wallet size={12} className="text-[#39ff14]" />
                    <span className="text-[#39ff14] font-['Space_Grotesk'] font-bold text-sm">₺{req.amount}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock size={12} className="text-[#baccb0]/50" />
                    <span className="text-[#baccb0]/50 font-['Space_Grotesk'] text-[10px]">{formatDate(req.created_at)}</span>
                  </div>
                </div>
              </div>

              {/* Location Badge */}
              {(req.city || req.district) && (
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#39ff14]/5 border border-[#39ff14]/20 w-fit">
                  <MapPin size={11} className="text-[#39ff14]" />
                  <span className="text-[#39ff14] font-['Space_Grotesk'] text-[10px] font-bold uppercase tracking-wider">
                    {req.city}{req.district ? ` / ${req.district}` : ''}
                  </span>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2 pt-1 border-t border-[#3c4b35]/10">
                <button className="flex-1 flex items-center justify-center gap-1.5 py-2 text-[10px] font-['Space_Grotesk'] font-bold uppercase tracking-wider text-[#39ff14] border border-[#39ff14]/20 hover:bg-[#39ff14]/10 transition-all">
                  <CheckCircle size={12} />
                  Onayla
                </button>
                <button className="flex-1 flex items-center justify-center gap-1.5 py-2 text-[10px] font-['Space_Grotesk'] font-bold uppercase tracking-wider text-[#c50015] border border-[#c50015]/20 hover:bg-[#c50015]/10 transition-all">
                  <XCircle size={12} />
                  Reddet
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminRequests;
