import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AdminLogout: React.FC = () => {
  const navigate = useNavigate();
  const { signOut } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <section className="flex-1 flex items-center justify-center p-8 z-10 w-full min-h-[80vh]">
      <div className="w-full max-w-2xl bg-[#1d2023]/60 backdrop-blur-xl p-1 border border-[#3c4b35]/20 rounded-sm">
        <div className="border border-[#3c4b35]/40 p-12 flex flex-col items-center text-center space-y-8 relative overflow-hidden bg-[#111417]/80">
          
          {/* Tactical Iconography */}
          <div className="relative">
            <div className="absolute inset-0 bg-[#c50015]/10 blur-2xl rounded-full scale-150"></div>
            <div className="w-24 h-24 rounded-full border border-[#c50015]/30 flex items-center justify-center relative z-10">
              <span className="material-symbols-outlined text-[#c50015] text-5xl font-bold">power_settings_new</span>
            </div>
          </div>
          
          {/* Message Cluster */}
          <div className="space-y-4 max-w-md">
            <h2 className="text-3xl font-['Space_Grotesk'] font-bold tracking-tight text-[#e1e2e7] uppercase">AKTİF OTURUM SONLANDIRILSIN MI?</h2>
            <p className="text-[#baccb0] leading-relaxed">
              <span className="text-[#39ff14]">Workigom Siber Operasyon Merkezi</span> güvenli ağ geçidinden bağlantınız kesilmek üzere. Tüm şifreli akışlar sonlandırılacak ve yerel önbellek temizlenecektir.
            </p>
          </div>
          
          {/* Data Visualizer (Minimalist) */}
          <div className="w-full flex justify-center gap-8 py-6 border-y border-[#3c4b35]/20">
            <div className="text-left">
              <span className="block text-[10px] font-['Space_Grotesk'] text-[#baccb0] uppercase tracking-tighter">ÇALIŞMA SÜRESİ</span>
              <span className="text-sm font-mono text-[#39ff14]">04:12:44:09</span>
            </div>
            <div className="text-left">
              <span className="block text-[10px] font-['Space_Grotesk'] text-[#baccb0] uppercase tracking-tighter">IP_ADRESİ</span>
              <span className="text-sm font-mono text-[#39ff14]">192.168.1.104</span>
            </div>
            <div className="text-left">
              <span className="block text-[10px] font-['Space_Grotesk'] text-[#baccb0] uppercase tracking-tighter">ŞİFRELEME</span>
              <span className="text-sm font-mono text-[#39ff14]">AES-256</span>
            </div>
          </div>
          
          {/* Action Controls */}
          <div className="flex flex-col sm:flex-row gap-4 w-full pt-4">
            <button 
              onClick={() => navigate(-1)}
              className="flex-1 py-4 px-8 border border-[#3c4b35]/40 text-[#e1e2e7] font-['Space_Grotesk'] font-bold uppercase tracking-widest text-sm hover:bg-white/5 transition-all duration-300"
            >
              İPTAL_ET
            </button>
            <button 
              onClick={handleSignOut}
              className="flex-1 py-4 px-8 bg-gradient-to-r from-[#c50015] to-[#93000a] text-white font-['Space_Grotesk'] font-bold uppercase tracking-widest text-sm shadow-[0_0_20px_rgba(197,0,21,0.3)] hover:brightness-110 active:scale-95 transition-all duration-200"
            >
              ÇIKIŞI_ONAYLA
            </button>
          </div>
          
          {/* Terminal Footer */}
          <div className="pt-6 w-full opacity-40">
            <div className="flex justify-between items-center text-[9px] font-mono uppercase tracking-widest text-[#baccb0]">
              <span>SENTINEL_PROTOKOL_v4.2</span>
              <span>GÜVENLİK_KİMLİĞİ: 88-X992-B</span>
              <span>DÜĞÜM_01</span>
            </div>
          </div>
          
        </div>
      </div>
    </section>
  );
};

export default AdminLogout;
