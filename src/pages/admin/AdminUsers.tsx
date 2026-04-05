import React from 'react';

const AdminUsers: React.FC = () => {
  return (
    <div className="p-10 flex flex-col gap-8 text-[#e1e2e7]">
      {/* Context Header */}
      <div className="flex flex-col gap-2">
        <span className="text-[10px] font-['Space_Grotesk'] tracking-[0.4em] text-[#39ff14]/60 uppercase">Güvenlik Segmenti // Kullanıcı Operasyonları</span>
        <h2 className="text-3xl font-['Space_Grotesk'] font-bold text-[#e1e2e7] uppercase tracking-tight">Workigom Siber Operasyon Merkezi</h2>
      </div>

      {/* Stats Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-2 bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/20 p-6 flex flex-col justify-between h-40 relative overflow-hidden group">
          <div className="absolute -right-4 -bottom-4 opacity-5 text-8xl font-black font-['Space_Grotesk'] group-hover:opacity-10 transition-opacity">01</div>
          <p className="text-xs font-['Space_Grotesk'] text-[#c3c6cf] tracking-widest uppercase">Toplam Kullanıcı</p>
          <div className="flex items-baseline gap-2">
            <span className="text-5xl font-['Space_Grotesk'] font-bold text-[#39ff14]">12,842</span>
            <span className="text-xs text-[#39ff14]/60">+12% geçen yıla göre</span>
          </div>
        </div>
        <div className="md:col-span-2 bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/20 p-6 flex flex-col justify-between h-40 relative overflow-hidden group">
          <div className="absolute -right-4 -bottom-4 opacity-5 text-8xl font-black font-['Space_Grotesk'] group-hover:opacity-10 transition-opacity">02</div>
          <p className="text-xs font-['Space_Grotesk'] text-[#c3c6cf] tracking-widest uppercase">Yeni Kullanıcılar (Son 7 Gün)</p>
          <div className="flex items-baseline gap-2">
            <span className="text-5xl font-['Space_Grotesk'] font-bold text-[#e1e2e7]">439</span>
            <span className="material-symbols-outlined text-[#39ff14] text-sm">trending_up</span>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-4 py-4 px-6 bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/20">
        <span className="text-[10px] font-['Space_Grotesk'] tracking-widest text-[#baccb0] uppercase mr-2">Filtreler:</span>
        <select className="bg-[#191c1f] border-b border-[#3c4b35]/30 text-xs font-['Space_Grotesk'] text-[#c3c6cf] py-2 px-4 focus:ring-0 focus:border-[#39ff14] transition-colors outline-none cursor-pointer">
          <option>Şehir: TÜM_KONUMLAR</option>
          <option>Istanbul</option>
          <option>Ankara</option>
          <option>Izmir</option>
        </select>
        <select className="bg-[#191c1f] border-b border-[#3c4b35]/30 text-xs font-['Space_Grotesk'] text-[#c3c6cf] py-2 px-4 focus:ring-0 focus:border-[#39ff14] transition-colors outline-none cursor-pointer">
          <option>Yaş: TÜM_ARALIK</option>
          <option>18-24</option>
          <option>25-34</option>
          <option>35-44</option>
        </select>
        <select className="bg-[#191c1f] border-b border-[#3c4b35]/30 text-xs font-['Space_Grotesk'] text-[#c3c6cf] py-2 px-4 focus:ring-0 focus:border-[#39ff14] transition-colors outline-none cursor-pointer">
          <option>Cinsiyet: TÜMÜ</option>
          <option>Erkek</option>
          <option>Kadın</option>
          <option>Diğer</option>
        </select>
        <button className="ml-auto flex items-center gap-2 text-[10px] font-['Space_Grotesk'] text-[#39ff14] uppercase tracking-widest hover:opacity-80 transition-opacity">
          <span className="material-symbols-outlined text-sm">refresh</span>
          Filtreleri Sıfırla
        </button>
      </div>

      {/* User List Table */}
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-12 px-8 text-[10px] font-['Space_Grotesk'] text-[#baccb0] tracking-[0.2em] uppercase mb-2">
          <div className="col-span-4">İsim</div>
          <div className="col-span-2">Şehir</div>
          <div className="col-span-2">Yaş</div>
          <div className="col-span-2">Cinsiyet</div>
          <div className="col-span-2 text-right">İşlemler</div>
        </div>
        
        <div className="flex flex-col gap-3">
          {/* Table Row 1 */}
          <div className="grid grid-cols-12 items-center px-8 py-4 bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/10 hover:border-[#39ff14]/30 transition-all duration-300 group">
            <div className="col-span-4 flex items-center gap-3">
              <div className="w-8 h-8 bg-[#191c1f] rounded border border-[#3c4b35]/30 flex items-center justify-center overflow-hidden">
                <img className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDFZnbl5Gt5pSfjk17kJrxuZTiUMJrJJ-rjVAAw1yvYi4RKU3-e5Qm7qLN-kk6V-3sexxM1H2XxsuuAU0nVS7IKWKVZseoNEQHgwTXJYBJZkfk-hEruJNkj1K9-TWDlSCSyzEHw70Tv7D5bxg59LssQWe5Wvvq99-ZOtBr78eJL6hRGkOAg91eIMSx5A4wrT9lH3RBW5lo7-uAoUEJEjE8Jbh_o0BGeS2cwF-j50MhXdHP-e9rOt5nsgjVYgJhlo-dj-evflLbTfNMV" />
              </div>
              <span className="text-sm font-medium text-[#e1e2e7]">Alex Volkov</span>
            </div>
            <div className="col-span-2 text-xs text-[#c3c6cf]">Istanbul</div>
            <div className="col-span-2 text-xs text-[#c3c6cf]">28</div>
            <div className="col-span-2 text-xs text-[#c3c6cf]">Erkek</div>
            <div className="col-span-2 flex justify-end">
              <button className="flex items-center gap-2 py-1.5 px-4 bg-[#93000a] text-[#ffdad6] text-[10px] font-['Space_Grotesk'] uppercase font-bold shadow-[0_0_12px_rgba(197,0,21,0.2)] hover:brightness-125 transition-all">
                <span className="material-symbols-outlined text-xs">block</span>
                Engelle
              </button>
            </div>
          </div>
          
          {/* Table Row 3 (Banned State) */}
          <div className="grid grid-cols-12 items-center px-8 py-4 bg-[#c50015]/5 border border-[#c50015]/20 backdrop-blur-xl transition-all duration-300 opacity-60">
            <div className="col-span-4 flex items-center gap-3">
              <div className="w-8 h-8 bg-[#191c1f] rounded border border-[#3c4b35]/30 flex items-center justify-center overflow-hidden">
                <img className="w-full h-full object-cover grayscale opacity-50" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBc_QxD6NpkX-vcnwVnb5-PcnPC5eGp3UiMsiN_cCpkI30aMFFa2jsFQdWGUxXhEmWmf2KiMYJXbHtYMSz3ut5_kjRfLh_Pu9XR4LNd8ElV9f4hRz5NKoPjpTJHvDGbHTpfZglJM5BeIcv7cAlLsSVgvYEnNZG3rXFEAUnh_aTkbvIDJwqbtwdUgjnWwZdwSK00HHaHhkOqWoOQTe5ljhCjk749xwUFmZOxC_zORDyeeheKgiQm-6LtaGVv_tEMbUfol4U_P_oLw8xA" />
              </div>
              <div>
                <span className="text-sm font-medium text-[#e1e2e7] line-through">Marcus Vane</span>
                <p className="text-[9px] text-[#c50015] font-bold uppercase tracking-widest">Durum: YASAKLI</p>
              </div>
            </div>
            <div className="col-span-2 text-xs text-[#c3c6cf]">Berlin</div>
            <div className="col-span-2 text-xs text-[#c3c6cf]">42</div>
            <div className="col-span-2 text-xs text-[#c3c6cf]">Erkek</div>
            <div className="col-span-2 flex justify-end">
              <button className="flex items-center gap-2 py-1.5 px-4 border border-[#3c4b35]/40 text-[#c3c6cf] text-[10px] font-['Space_Grotesk'] uppercase hover:bg-[#1d2023] transition-all">
                Engeli Kaldır
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Pagination */}
      <div className="mt-4 flex justify-between items-center px-6">
        <span className="text-[10px] font-['Space_Grotesk'] text-[#c3c6cf] tracking-widest uppercase">12.842 kayıttan 1 - 25 arası gösteriliyor</span>
        <div className="flex gap-4">
          <button className="p-2 border border-[#3c4b35]/30 hover:border-[#39ff14] transition-colors cursor-pointer text-[#e1e2e7]">
            <span className="material-symbols-outlined text-sm">arrow_back_ios_new</span>
          </button>
          <button className="p-2 border border-[#39ff14] bg-[#39ff14]/10 text-[#39ff14] cursor-pointer">
            <span className="material-symbols-outlined text-sm">arrow_forward_ios</span>
          </button>
        </div>
      </div>

    </div>
  );
};

export default AdminUsers;
