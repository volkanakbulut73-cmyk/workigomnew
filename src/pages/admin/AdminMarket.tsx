import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { MapPin, Clock, Tag, User, CheckCircle, XCircle, Loader2, Package } from 'lucide-react';

interface SwapItem {
  id: string;
  owner_id: string;
  title: string;
  description: string | null;
  required_balance: number;
  photo_url: string | null;
  city: string | null;
  district: string | null;
  created_at: string;
  profiles?: { full_name: string; avatar_url: string } | null;
}

const AdminMarket: React.FC = () => {
  const [listings, setListings] = useState<SwapItem[]>([]);
  const [loading, setLoading] = useState(true);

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

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('tr-TR', {
      day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const getFirstImage = (photoUrl: string | null) => {
    if (!photoUrl) return null;
    return photoUrl.split(',')[0];
  };

  return (
    <div className="p-10 flex flex-col gap-8 text-[#e1e2e7]">
      <div className="flex flex-col gap-2">
        <span className="text-[10px] font-['Space_Grotesk'] tracking-[0.4em] text-[#39ff14]/60 uppercase">Güvenlik Segmenti // Pazar</span>
        <h2 className="text-3xl font-['Space_Grotesk'] font-bold text-[#e1e2e7] uppercase tracking-tight">Pazar Onaylama</h2>
        <p className="text-[#baccb0]/60 font-['Space_Grotesk'] text-xs uppercase tracking-wider">
          Toplam ilan sayısı: <span className="text-[#39ff14] font-bold">{listings.length}</span>
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={28} className="animate-spin text-[#39ff14]" />
        </div>
      ) : listings.length === 0 ? (
        <div className="p-6 bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/20">
          <p className="text-[#baccb0] font-['Space_Grotesk'] text-sm uppercase">Pazar sistemleri stabil durumda.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {listings.map((item) => (
            <div
              key={item.id}
              className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/20 flex flex-col hover:border-[#39ff14]/30 transition-all duration-300 group overflow-hidden"
            >
              {/* Image */}
              {getFirstImage(item.photo_url) ? (
                <div className="h-36 bg-cover bg-center relative" style={{ backgroundImage: `url('${getFirstImage(item.photo_url)}')` }}>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1d2023] to-transparent" />
                </div>
              ) : (
                <div className="h-24 bg-[#111417] flex items-center justify-center">
                  <Package size={28} className="text-[#3c4b35]/40" />
                </div>
              )}

              <div className="p-5 flex flex-col gap-3 flex-1">
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-[#39ff14]/10 border border-[#39ff14]/20 flex items-center justify-center">
                      <User size={12} className="text-[#39ff14]" />
                    </div>
                    <span className="text-[#baccb0]/70 font-['Space_Grotesk'] text-[10px] font-bold uppercase">
                      {(item.profiles as any)?.full_name || 'Anonim'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Tag size={10} className="text-[#39ff14]" />
                    <span className="text-[#39ff14] font-['Space_Grotesk'] font-bold text-sm">₺{item.required_balance}</span>
                  </div>
                </div>

                {/* Title & Description */}
                <div>
                  <h3 className="text-[#e1e2e7] font-['Space_Grotesk'] font-bold text-base uppercase">{item.title}</h3>
                  {item.description && (
                    <p className="text-[#baccb0]/50 font-['Space_Grotesk'] text-[11px] mt-1 line-clamp-2">{item.description}</p>
                  )}
                </div>

                {/* Meta */}
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <Clock size={10} className="text-[#baccb0]/40" />
                    <span className="text-[#baccb0]/40 font-['Space_Grotesk'] text-[10px]">{formatDate(item.created_at)}</span>
                  </div>

                  {/* Location Badge */}
                  {(item.city || item.district) && (
                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#39ff14]/5 border border-[#39ff14]/20">
                      <MapPin size={10} className="text-[#39ff14]" />
                      <span className="text-[#39ff14] font-['Space_Grotesk'] text-[10px] font-bold uppercase tracking-wider">
                        {item.city}{item.district ? ` / ${item.district}` : ''}
                      </span>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2 mt-auto border-t border-[#3c4b35]/10">
                  <button className="flex-1 flex items-center justify-center gap-1.5 py-2 text-[10px] font-['Space_Grotesk'] font-bold uppercase tracking-wider text-[#39ff14] border border-[#39ff14]/20 hover:bg-[#39ff14]/10 transition-all">
                    <CheckCircle size={12} />
                    Onayla
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-1.5 py-2 text-[10px] font-['Space_Grotesk'] font-bold uppercase tracking-wider text-[#c50015] border border-[#c50015]/20 hover:bg-[#c50015]/10 transition-all">
                    <XCircle size={12} />
                    Kaldır
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminMarket;
