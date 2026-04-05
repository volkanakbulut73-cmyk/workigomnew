import React from 'react';

const AdminDashboard: React.FC = () => {
  return (
    <div className="px-10 py-4">
      {/* Dashboard Title / Context */}
      <div className="mb-10 relative">
        <div className="absolute -left-10 top-0 h-full w-1 bg-[#39ff14]/20"></div>
        <div className="text-[64px] font-black absolute -top-8 -left-4 opacity-5 pointer-events-none select-none font-['Space_Grotesk'] text-[#e1e2e7]">01</div>
        <h2 className="text-4xl font-['Space_Grotesk'] font-bold tracking-tight text-[#e1e2e7]">GÖSTERGE PANELİ</h2>
        <div className="flex items-center gap-2 mt-1">
          <span className="w-2 h-2 rounded-full bg-[#39ff14] animate-pulse"></span>
          <span className="text-[10px] font-['Space_Grotesk'] uppercase tracking-widest text-[#baccb0]">Canlı Sistem Telemetrisi Aktif</span>
        </div>
      </div>

      {/* Bento Grid: Upper Counters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        
        {/* Active Users */}
        <div className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/20 p-6 flex flex-col gap-2 relative overflow-hidden transition-all hover:shadow-[0_0_15px_rgba(57,255,20,0.15)] hover:border-[#39ff14]/30">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <span className="material-symbols-outlined text-4xl">group</span>
          </div>
          <span className="text-[10px] font-['Space_Grotesk'] text-[#baccb0] uppercase tracking-widest">Aktif Kullanıcılar (Canlı)</span>
          <div className="text-4xl font-['Space_Grotesk'] font-bold text-[#39ff14] flex items-baseline gap-2">
            1,482
            <span className="text-xs font-['Inter'] text-[#2ae500]/70 font-normal">+12%</span>
          </div>
          <div className="mt-4 h-1 w-full bg-[#191c1f]">
            <div className="h-full bg-[#39ff14] w-3/4"></div>
          </div>
        </div>

        {/* Pending Tasks */}
        <div className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/20 p-6 flex flex-col gap-2 relative overflow-hidden transition-all hover:shadow-[0_0_15px_rgba(57,255,20,0.15)] hover:border-[#39ff14]/30">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <span className="material-symbols-outlined text-4xl">assignment_late</span>
          </div>
          <span className="text-[10px] font-['Space_Grotesk'] text-[#baccb0] uppercase tracking-widest">Bekleyen Görevler</span>
          <div className="text-4xl font-['Space_Grotesk'] font-bold text-[#e1e2e7] flex items-baseline gap-2">
            42
            <span className="text-[10px] font-['Space_Grotesk'] text-[#c50015] uppercase tracking-[0.2em] font-medium px-2 py-0.5 bg-[#c50015]/10">İşlem Gerekli</span>
          </div>
          <div className="flex gap-4 mt-4">
            <div className="text-[10px] font-['Space_Grotesk'] uppercase text-[#baccb0]">Talep: <span className="text-[#e1e2e7]">18</span></div>
            <div className="text-[10px] font-['Space_Grotesk'] uppercase text-[#baccb0]">Pazar: <span className="text-[#e1e2e7]">24</span></div>
          </div>
        </div>

        {/* Daily Volume */}
        <div className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/20 p-6 flex flex-col gap-2 relative overflow-hidden transition-all hover:shadow-[0_0_15px_rgba(57,255,20,0.15)] hover:border-[#39ff14]/30">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <span className="material-symbols-outlined text-4xl">monetization_on</span>
          </div>
          <span className="text-[10px] font-['Space_Grotesk'] text-[#baccb0] uppercase tracking-widest">Günlük Hacim</span>
          <div className="text-4xl font-['Space_Grotesk'] font-bold text-[#e1e2e7]">₺ 284,500</div>
          <div className="mt-4 flex items-center gap-1">
            <span className="material-symbols-outlined text-[#39ff14] text-sm">trending_up</span>
            <span className="text-[10px] font-['Space_Grotesk'] uppercase text-[#39ff14]">Pazar Akışı Stabil</span>
          </div>
        </div>

      </div>

      {/* Asymmetric Layout: Chart & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-8 items-stretch">
        
        {/* User Growth Chart */}
        <div className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/20 p-8 shadow-[0_0_15px_rgba(57,255,20,0.15)] lg:col-span-4">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="font-['Space_Grotesk'] font-bold text-xl text-[#e1e2e7] uppercase tracking-tight">Büyüme Analitikleri</h3>
              <p className="text-xs text-[#baccb0] font-['Space_Grotesk'] mt-1 uppercase tracking-widest">7 Günlük Genişleme Vektörü</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="px-3 py-1 bg-[#39ff14] text-[#022100] text-[10px] font-bold font-['Space_Grotesk'] uppercase">7D</button>
              <button className="px-3 py-1 border border-[#3c4b35] text-[#baccb0] text-[10px] font-bold font-['Space_Grotesk'] uppercase transition-colors hover:border-[#39ff14] hover:text-[#39ff14]">30D</button>
            </div>
          </div>
          
          <div className="relative h-[240px] flex items-end justify-between gap-2 border-b border-l border-[#3c4b35]/30 pl-4 pb-4">
            <div className="absolute inset-0 grid grid-rows-4 pointer-events-none">
              <div className="border-t border-[#3c4b35]/10"></div>
              <div className="border-t border-[#3c4b35]/10"></div>
              <div className="border-t border-[#3c4b35]/10"></div>
              <div className="border-t border-[#3c4b35]/10"></div>
            </div>
            
            <div className="flex-1 bg-gradient-to-t from-[#39ff14]/20 to-[#39ff14] h-[40%] relative group cursor-pointer transition-all hover:h-[45%]"></div>
            <div className="flex-1 bg-gradient-to-t from-[#39ff14]/20 to-[#39ff14] h-[55%] relative group cursor-pointer transition-all hover:h-[60%]"></div>
            <div className="flex-1 bg-gradient-to-t from-[#39ff14]/20 to-[#39ff14] h-[48%] relative group cursor-pointer transition-all hover:h-[53%]"></div>
            <div className="flex-1 bg-gradient-to-t from-[#39ff14]/20 to-[#39ff14] h-[72%] relative group cursor-pointer transition-all hover:h-[77%]"></div>
            <div className="flex-1 bg-gradient-to-t from-[#39ff14]/20 to-[#39ff14] h-[65%] relative group cursor-pointer transition-all hover:h-[70%]"></div>
            <div className="flex-1 bg-gradient-to-t from-[#39ff14]/20 to-[#39ff14] h-[88%] relative group cursor-pointer transition-all hover:h-[93%]"></div>
            <div className="flex-1 bg-gradient-to-t from-[#39ff14]/20 to-[#39ff14] h-[95%] border-t-2 border-[#39ff14] shadow-[0_-5px_15px_rgba(57,255,20,0.4)] relative group cursor-pointer transition-all hover:h-[100%]">
              <div className="absolute -top-7 left-1/2 -translate-x-1/2 hidden group-hover:block text-[10px] font-bold text-[#e1e2e7] bg-[#111417] px-2 py-1 border border-[#39ff14]">1.1K</div>
            </div>
          </div>
          
          <div className="flex justify-between mt-4 px-4">
            <span className="text-[9px] font-['Space_Grotesk'] text-[#baccb0] uppercase">Pzt</span>
            <span className="text-[9px] font-['Space_Grotesk'] text-[#baccb0] uppercase">Sal</span>
            <span className="text-[9px] font-['Space_Grotesk'] text-[#baccb0] uppercase">Çar</span>
            <span className="text-[9px] font-['Space_Grotesk'] text-[#baccb0] uppercase">Per</span>
            <span className="text-[9px] font-['Space_Grotesk'] text-[#baccb0] uppercase">Cum</span>
            <span className="text-[9px] font-['Space_Grotesk'] text-[#baccb0] uppercase">Cmt</span>
            <span className="text-[9px] font-['Space_Grotesk'] text-[#39ff14] font-bold uppercase">Paz</span>
          </div>
        </div>

        {/* Live Log Activity */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <div className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/20 p-6 flex-1 flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-['Space_Grotesk'] font-bold text-sm text-[#e1e2e7] uppercase tracking-widest flex items-center gap-2">
                <span className="material-symbols-outlined text-sm text-[#39ff14]">rss_feed</span>
                LIVE_LOG
              </h3>
              <span className="text-[9px] font-['Space_Grotesk'] text-[#39ff14]/70 border border-[#39ff14]/20 px-2 py-0.5 uppercase">Senkronize Ediliyor...</span>
            </div>
            
            <div className="space-y-4 flex-1">
              {[
                { title: 'Kullanıcı 0xFA42 yeni ilan açtı', sub: 'Kategori: Pazar_H4', time: '14:22:01', glow: true },
                { title: 'Toplu Talep #882 Onaylandı', sub: 'Operatör: ADMIN_01', time: '14:19:44' },
                { title: 'Finans: Eşik değere ulaşıldı (₺100k)', sub: 'Modül: Cüzdan_v2', time: '14:15:30' },
                { title: 'Mesajlaşma: Yeni Destek Talebi', sub: 'Tür: Teknik', time: '14:10:12' },
                { title: 'Kullanıcı Kaydı: 0x92BC', sub: 'IP: 192.168.1.1', time: '13:58:04' }
              ].map((log, i) => (
                <div key={i} className={`pl-4 py-1 hover:bg-[#1d2023] transition-colors cursor-crosshair border-l-2 ${log.glow ? 'border-[#39ff14]' : 'border-[#3c4b35]'}`}>
                  <p className="text-xs text-[#e1e2e7] font-medium">{log.title}</p>
                  <div className="flex justify-between mt-1">
                    <span className="text-[10px] text-[#baccb0] font-['Space_Grotesk'] uppercase">{log.sub}</span>
                    <span className="text-[9px] text-[#39ff14]/50 font-mono">{log.time}</span>
                  </div>
                </div>
              ))}
            </div>
            
            <button className="w-full mt-6 py-2 border border-[#3c4b35]/30 text-[10px] font-['Space_Grotesk'] uppercase tracking-widest text-[#baccb0] hover:text-[#39ff14] hover:border-[#39ff14] transition-all">
              Tüm Sistem Kayıtlarını Görüntüle
            </button>
          </div>
        </div>

      </div>

      {/* Operational Blueprint Visual */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-1 bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/20 border-dashed p-4 flex items-center justify-center grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all cursor-pointer">
          <div className="text-center">
            <span className="material-symbols-outlined text-3xl mb-2 block text-[#39ff14]">settings_input_component</span>
            <span className="text-[9px] font-['Space_Grotesk'] text-[#e1e2e7] uppercase tracking-widest">Düğüm Bağla</span>
          </div>
        </div>
        
        <div className="md:col-span-3 bg-[#323539]/20 overflow-hidden relative border border-[#3c4b35]/20">
          <img 
            alt="Network Mapping" 
            className="w-full h-full object-cover opacity-20" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDxKnm-6pO5hdh0fUlw0Er7R3FCRfnkAUJtIG-TRkpXL_74VCguq_fCTx8XpcnETCxs8z3L2-VVh6uP_l-7O_uod3sl9bZQUjIuywnDr5Y5qZ7_fKoCiX7g0nKvKeTNQVz3vEs6tf_YJhBrV9a5NLLIH5K7WddR7pkS5L6VQkRKPnalI6NSzZfIpenvKl1StJBBq_EHkbZYLgdx6Ta7ZWf3A_s8JZlJn6khnpZpG4LaXczRfjt-cs_CldC6j-OSxfVY_Q-5BqscmLvE"
          />
          <div className="absolute inset-0 p-6 flex flex-col justify-center">
            <span className="text-[10px] font-['Space_Grotesk'] text-[#39ff14] uppercase tracking-[0.4em] mb-1">Ağ_Topolojisi_Aktif</span>
            <h4 className="font-bold text-xl font-['Space_Grotesk'] text-[#e1e2e7]">Tüm düğümler nominal parametreler dahilinde çalışıyor.</h4>
          </div>
        </div>
      </div>

    </div>
  );
};

export default AdminDashboard;
