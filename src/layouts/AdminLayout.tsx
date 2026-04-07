import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const { isLoading, profile } = useAuth();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#111417] text-[#39ff14] gap-4">
        <div className="w-10 h-10 border-4 border-[#39ff14]/20 border-t-[#39ff14] rounded-full animate-spin shadow-[0_0_15px_rgba(57,255,20,0.3)]"></div>
        <span className="text-xs font-['Space_Grotesk'] font-bold tracking-[0.3em] uppercase animate-pulse">SİSTEM YETKİSİ KONTROL EDİLİYOR...</span>
      </div>
    );
  }

  // Fallback double check (though App.tsx handles this)
  if (profile?.role !== 'admin') {
    return null;
  }

  return (
    <div className="flex min-h-screen overflow-x-hidden bg-[#111417] text-[#e1e2e7] font-['Inter',sans-serif]">
      {/* Dynamic Background Pattern */}
      <div 
        className="fixed inset-0 pointer-events-none z-0" 
        style={{
          backgroundImage: 'radial-gradient(#3c4b35 0.5px, transparent 0.5px)',
          backgroundSize: '16px 16px'
        }}
      />
      
      {/* Sidebar Navigation */}
      <aside className="h-screen w-1/4 fixed left-0 top-0 border-r border-[#3c4b35]/20 bg-[#111417]/60 backdrop-blur-xl flex flex-col py-8 px-6 shadow-[20px_0_40px_rgba(0,0,0,0.3)] z-50">
        <div className="mb-12 cursor-pointer" onClick={() => navigate('/admin')}>
          <h1 className="text-2xl font-bold tracking-tighter text-[#39ff14] drop-shadow-[0_0_8px_rgba(57,255,20,0.5)] font-['Space_Grotesk']">SENTINEL</h1>
          <p className="font-['Space_Grotesk'] text-[10px] tracking-[0.3em] uppercase text-[#baccb0] mt-2">Siber Operasyon Merkezi</p>
        </div>

        <nav className="flex-1 space-y-2 flex flex-col">
          <NavLink 
            to="/admin" end
            className={({isActive}) => `flex items-center gap-4 px-4 py-3 font-['Space_Grotesk'] tracking-wider uppercase text-xs transition-all duration-300 scale-98 active:scale-95 ${isActive ? 'text-[#39ff14] border-r-2 border-[#39ff14] bg-gradient-to-r from-[#39ff14]/10 to-transparent' : 'hover:bg-[#39ff14]/5 text-[#c3c6cf] opacity-70 hover:opacity-100'}`}
          >
            <span className="material-symbols-outlined text-lg">dashboard</span>
            <span>01 GÖSTERGE PANELİ</span>
          </NavLink>
          
          <NavLink 
            to="/admin/users"
            className={({isActive}) => `flex items-center gap-4 px-4 py-3 font-['Space_Grotesk'] tracking-wider uppercase text-xs transition-all duration-300 scale-98 active:scale-95 ${isActive ? 'text-[#39ff14] border-r-2 border-[#39ff14] bg-gradient-to-r from-[#39ff14]/10 to-transparent' : 'hover:bg-[#39ff14]/5 text-[#c3c6cf] opacity-70 hover:opacity-100'}`}
          >
            <span className="material-symbols-outlined text-lg">admin_panel_settings</span>
            <span>02 KULLANICI YÖNETİMİ</span>
          </NavLink>

          <NavLink 
            to="/admin/requests"
            className={({isActive}) => `flex items-center gap-4 px-4 py-3 font-['Space_Grotesk'] tracking-wider uppercase text-xs transition-all duration-300 scale-98 active:scale-95 ${isActive ? 'text-[#39ff14] border-r-2 border-[#39ff14] bg-gradient-to-r from-[#39ff14]/10 to-transparent' : 'hover:bg-[#39ff14]/5 text-[#c3c6cf] opacity-70 hover:opacity-100'}`}
          >
            <span className="material-symbols-outlined text-lg">pending_actions</span>
            <span>03 TALEPLER YÖNETİMİ</span>
          </NavLink>

          <NavLink 
            to="/admin/market"
            className={({isActive}) => `flex items-center gap-4 px-4 py-3 font-['Space_Grotesk'] tracking-wider uppercase text-xs transition-all duration-300 scale-98 active:scale-95 ${isActive ? 'text-[#39ff14] border-r-2 border-[#39ff14] bg-gradient-to-r from-[#39ff14]/10 to-transparent' : 'hover:bg-[#39ff14]/5 text-[#c3c6cf] opacity-70 hover:opacity-100'}`}
          >
            <span className="material-symbols-outlined text-lg">storefront</span>
            <span>04 MARKET YÖNETİMİ</span>
          </NavLink>

          <NavLink 
            to="/admin/finance"
            className={({isActive}) => `flex items-center gap-4 px-4 py-3 font-['Space_Grotesk'] tracking-wider uppercase text-xs transition-all duration-300 scale-98 active:scale-95 ${isActive ? 'text-[#39ff14] border-r-2 border-[#39ff14] bg-gradient-to-r from-[#39ff14]/10 to-transparent' : 'hover:bg-[#39ff14]/5 text-[#c3c6cf] opacity-70 hover:opacity-100'}`}
          >
            <span className="material-symbols-outlined text-lg">payments</span>
            <span>05 FİNANS</span>
          </NavLink>

          <NavLink 
            to="/admin/messages"
            className={({isActive}) => `flex items-center gap-4 px-4 py-3 font-['Space_Grotesk'] tracking-wider uppercase text-xs transition-all duration-300 scale-98 active:scale-95 ${isActive ? 'text-[#39ff14] border-r-2 border-[#39ff14] bg-gradient-to-r from-[#39ff14]/10 to-transparent' : 'hover:bg-[#39ff14]/5 text-[#c3c6cf] opacity-70 hover:opacity-100'}`}
          >
            <span className="material-symbols-outlined text-lg">chat</span>
            <span>06 MESAJLAR</span>
          </NavLink>
        </nav>

        <div className="pt-8 mt-auto border-t border-[#3c4b35]/10">
          <NavLink 
            to="/admin/logout"
            className={({isActive}) => `flex items-center gap-4 px-4 py-3 font-['Space_Grotesk'] tracking-wider uppercase text-xs transition-all duration-300 hover:bg-[#c50015]/5 text-[#c3c6cf] opacity-70 hover:opacity-100 hover:text-[#ffdad6] ${isActive ? 'text-[#ffdad6] bg-[#c50015]/10' : ''}`}
          >
            <span className="material-symbols-outlined text-lg">logout</span>
            <span>07 ÇIKIŞ</span>
          </NavLink>
        </div>

        {/* Status Scanner */}
        <div className="mt-8 h-1 w-full bg-[#1d2023] overflow-hidden">
          <div className="h-full bg-[#39ff14] w-1/3 animate-[pulse_2s_infinite]"></div>
        </div>
      </aside>

      {/* Main Content Stage */}
      <main className="w-3/4 ml-auto min-h-screen pb-20 relative z-10">
        {/* TopAppBar */}
        <header className="w-full sticky top-0 z-40 bg-[#111417]/80 flex justify-between items-center px-10 py-6 transition-colors duration-300 backdrop-blur-md border-b border-[#3c4b35]/20">
          <div className="flex items-center gap-4">
            <span className="material-symbols-outlined text-[#39ff14]">terminal</span>
            <span className="font-['Space_Grotesk'] font-black text-lg text-[#39ff14] tracking-wider uppercase">OPERASYON_MERKEZİ</span>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-right hidden sm:block">
              <div className="text-[10px] font-['Space_Grotesk'] text-[#baccb0] tracking-widest uppercase">Yönetici Jetonu</div>
              <div className="text-xs font-['Space_Grotesk'] font-bold text-[#39ff14]">{profile?.full_name?.toUpperCase() || 'ADMIN_S_01'}</div>
            </div>
            <div className="w-10 h-10 rounded-none border border-[#39ff14]/30 bg-[#282a2e] flex items-center justify-center overflow-hidden">
              <img 
                alt="ADMIN_PROFILE" 
                className="w-full h-full object-cover grayscale brightness-150 contrast-125" 
                src={profile?.avatar_url || "https://lh3.googleusercontent.com/aida-public/AB6AXuArC34dHgugtrtAwCuk73ucUPwtbIBovfodWf0ap_EJuy-fsSAd8j8TnqnGBcTHocw7bGKmhFAm4-8qAlfxXHmJ4e9NgRKMeSPSgquF_iBF_q6pS_iLM9yxXwO_Atu3x5mJVQUC2s6JWn8mjhagvP1dqYxteO69T10D8Ox8isq9x7E4sWr7jbch-XVj3R3UtgT4gtG--pHTsj-eDoyBFanZ_DrJ9RcNmCYbyy3SRtpPvMo7ma-8Pkn8jWJG67HHX0vssxWx35kjkHNi"}
              />
            </div>
          </div>
        </header>

        {/* Dynamic Route Content */}
        <Outlet />
      </main>
      
      {/* FAB for Operations */}
      <div className="fixed bottom-10 right-10 z-50">
        <button className="w-16 h-16 bg-[#39ff14] text-[#022100] flex items-center justify-center shadow-[0_0_20px_rgba(57,255,20,0.4)] transition-transform hover:scale-110 active:scale-95 group rounded-[0.125rem]">
          <span className="material-symbols-outlined text-3xl font-extrabold">add</span>
        </button>
      </div>
    </div>
  );
};

export default AdminLayout;
