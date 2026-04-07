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

      {/* Bento Grid: Upper Counters (Expanded to 4 Columns) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        
        {/* Active Users */}
        <div className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/20 p-6 flex flex-col gap-2 relative overflow-hidden transition-all hover:shadow-[0_0_15px_rgba(57,255,20,0.15)] hover:border-[#39ff14]/30">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <span className="material-symbols-outlined text-4xl text-[#39ff14]">group</span>
          </div>
          <span className="text-[10px] font-['Space_Grotesk'] text-[#baccb0] uppercase tracking-widest">Aktif Kullanıcılar</span>
          <div className="text-4xl font-['Space_Grotesk'] font-bold text-[#39ff14] flex items-baseline gap-2">
            1,482
            <span className="text-xs font-['Inter'] text-[#2ae500]/70 font-normal">+12%</span>
          </div>
          <div className="mt-4 h-1 w-full bg-[#191c1f]">
            <div className="h-full bg-[#39ff14] w-3/4 shadow-[0_0_8px_rgba(57,255,20,0.5)]"></div>
          </div>
        </div>

        {/* Global Point Matrix (New Integrated Widget) */}
        <div className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/20 p-6 flex flex-col gap-2 relative overflow-hidden transition-all hover:shadow-[0_0_15px_rgba(57,255,20,0.15)] hover:border-[#39ff14]/30">
          <div className="absolute top-0 right-0 p-4 opacity-10 text-[#39ff14]">
            <span className="material-symbols-outlined text-4xl">workspace_premium</span>
          </div>
          <span className="text-[10px] font-['Space_Grotesk'] text-[#baccb0] uppercase tracking-widest">Sistem Puan Havuzu</span>
          <div className="text-4xl font-['Space_Grotesk'] font-bold text-[#e1e2e7] flex items-baseline gap-2">
            85.4K
            <span className="text-[10px] font-['Space_Grotesk'] text-[#39ff14] uppercase tracking-[0.2em] px-2 py-0.5 bg-[#39ff14]/10 border border-[#39ff14]/20">XP_MATRIX</span>
          </div>
          <div className="mt-4 flex flex-col gap-1">
             <div className="flex justify-between items-center text-[9px] font-['Space_Grotesk'] text-[#baccb0]/60 uppercase">
                <span>Dağıtım Oranı</span>
                <span className="text-[#39ff14]">94%</span>
             </div>
             <div className="h-1 w-full bg-[#191c1f]">
                <div className="h-full bg-[#39ff14]/40 w-[94%]"></div>
             </div>
          </div>
        </div>

        {/* Daily Volume & Savings */}
        <div className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/20 p-6 flex flex-col gap-2 relative overflow-hidden transition-all hover:shadow-[0_0_15_px_rgba(57,255,20,0.15)] hover:border-[#39ff14]/30">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <span className="material-symbols-outlined text-4xl text-[#39ff14]">savings</span>
          </div>
          <span className="text-[10px] font-['Space_Grotesk'] text-[#baccb0] uppercase tracking-widest">Toplam Tasarruf</span>
          <div className="text-4xl font-['Space_Grotesk'] font-bold text-[#e1e2e7]">₺ 42.1K</div>
          <div className="mt-4 flex items-center gap-2">
             <span className="text-[10px] font-['Space_Grotesk'] uppercase text-[#39ff14] px-1.5 py-0.5 bg-[#39ff14]/10">ECO_MODE</span>
             <span className="text-[10px] font-['Space_Grotesk'] uppercase text-[#baccb0]/50 tracking-tighter">Hacim: ₺284K</span>
          </div>
        </div>

        {/* Pending Tasks */}
        <div className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/20 p-6 flex flex-col gap-2 relative overflow-hidden transition-all hover:shadow-[0_0_15px_rgba(57,255,20,0.15)] hover:border-[#39ff14]/30">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <span className="material-symbols-outlined text-4xl text-[#c50015]">report_problem</span>
          </div>
          <span className="text-[10px] font-['Space_Grotesk'] text-[#baccb0] uppercase tracking-widest">Bekleyen Görevler</span>
          <div className="text-4xl font-['Space_Grotesk'] font-bold text-[#e1e2e7] flex items-baseline gap-2">
            42
            <span className="text-[10px] font-['Space_Grotesk'] text-[#c50015] uppercase tracking-[0.2em] font-medium px-2 py-0.5 bg-[#c50015]/10 border border-[#c50015]/20">KRİTİK</span>
          </div>
          <div className="flex gap-4 mt-4">
            <div className="text-[10px] font-['Space_Grotesk'] uppercase text-[#baccb0]">Talep: <span className="text-[#e1e2e7]">18</span></div>
            <div className="text-[10px] font-['Space_Grotesk'] uppercase text-[#baccb0]">Pazar: <span className="text-[#e1e2e7]">24</span></div>
          </div>
        </div>

      </div>

      {/* Center Section: Analytics & Activity */}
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
            
            <div className="flex-1 bg-gradient-to-t from-[#39ff14]/5 to-[#39ff14]/30 h-[40%] relative group cursor-pointer transition-all hover:bg-[#39ff14]/40"></div>
            <div className="flex-1 bg-gradient-to-t from-[#39ff14]/5 to-[#39ff14]/30 h-[55%] relative group cursor-pointer transition-all hover:bg-[#39ff14]/40"></div>
            <div className="flex-1 bg-gradient-to-t from-[#39ff14]/5 to-[#39ff14]/30 h-[48%] relative group cursor-pointer transition-all hover:bg-[#39ff14]/40"></div>
            <div className="flex-1 bg-gradient-to-t from-[#39ff14]/5 to-[#39ff14]/30 h-[72%] relative group cursor-pointer transition-all hover:bg-[#39ff14]/40"></div>
            <div className="flex-1 bg-gradient-to-t from-[#39ff14]/5 to-[#39ff14]/30 h-[65%] relative group cursor-pointer transition-all hover:bg-[#39ff14]/40"></div>
            <div className="flex-1 bg-gradient-to-t from-[#39ff14]/5 to-[#39ff14]/30 h-[88%] relative group cursor-pointer transition-all hover:bg-[#39ff14]/40"></div>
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
                SİSTEM_AKIŞI_LOG
              </h3>
              <span className="text-[9px] font-['Space_Grotesk'] text-[#39ff14]/70 border border-[#39ff14]/20 px-2 py-0.5 uppercase">Canlı</span>
            </div>
            
            <div className="space-y-4 flex-1 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
              {[
                { title: 'Kullanıcı @volkan yeni ilan açtı', sub: 'Kategori: Pazar_H4', time: '14:22:01', glow: true },
                { title: 'Talep #882 Onaylandı', sub: 'Operatör: SENTINEL_01', time: '14:19:44' },
                { title: 'Puan Dağıtımı: 1420 XP', sub: 'Modül: Rewards_v3', time: '14:15:30' },
                { title: 'Yeni Destek Talebi: @support', sub: 'Tür: Teknik', time: '14:10:12' },
                { title: 'Güvenli Çıkış: @admin_x', sub: 'IP: 192.168.1.5', time: '13:58:04' }
              ].map((log, i) => (
                <div key={i} className={`pl-4 py-1.5 hover:bg-white/5 transition-colors cursor-crosshair border-l-2 ${log.glow ? 'border-[#39ff14]' : 'border-[#3c4b35]/40'}`}>
                  <p className="text-xs text-[#e1e2e7] font-medium">{log.title}</p>
                  <div className="flex justify-between mt-1">
                    <span className="text-[9px] text-[#baccb0]/60 font-['Space_Grotesk'] uppercase tracking-tight">{log.sub}</span>
                    <span className="text-[8px] text-[#39ff14]/40 font-mono">{log.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Bottom Section: Operator Leaderboard (Blended Design) */}
      <div className="mt-8">
        <div className="bg-[#1d2023]/80 backdrop-blur-2xl border border-[#39ff14]/20 p-8 relative overflow-hidden group shadow-[0_0_30px_rgba(57,255,20,0.05)]">
            {/* Visual Accents */}
            <div className="absolute top-0 left-0 w-2 h-full bg-[#39ff14]/10"></div>
            <div className="absolute -right-20 -top-20 w-64 h-64 bg-[#39ff14]/5 rounded-full blur-[100px]"></div>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                   <div className="flex items-center gap-2 mb-1">
                        <span className="material-symbols-outlined text-[#39ff14] text-lg">military_tech</span>
                        <h3 className="font-['Space_Grotesk'] font-black text-2xl text-[#e1e2e7] uppercase tracking-tighter">LİDERLİK_MATRİSİ</h3>
                   </div>
                   <p className="text-xs text-[#baccb0] font-['Space_Grotesk'] uppercase tracking-[0.4em]">En Yüksek Performanslı Operatörler</p>
                </div>
                
                <div className="flex gap-4 items-center bg-[#111417] px-6 py-3 border border-[#3c4b35]/30">
                    <div className="text-center px-4 border-r border-[#3c4b35]/30">
                        <span className="block text-[10px] text-[#baccb0] uppercase font-['Space_Grotesk']">Sıralama</span>
                        <span className="text-sm font-bold text-[#39ff14]">GLOBAL</span>
                    </div>
                    <div className="text-center px-4">
                        <span className="block text-[10px] text-[#baccb0] uppercase font-['Space_Grotesk']">Güncelleme</span>
                        <span className="text-sm font-bold text-[#39ff14]">14:45:00</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { rank: '01', name: 'Alpha_Walker', points: '14,280', xp: '92%', status: 'PREMIUM' },
                    { rank: '02', name: 'Cyber_Naw', points: '12,940', xp: '88%', status: 'ELITE' },
                    { rank: '03', name: 'Neon_Pulse', points: '11,500', xp: '84%', status: 'VETERAN' },
                    { rank: '04', name: 'Ghost_Shell', points: '10,200', xp: '79%', status: 'CORE' },
                ].map((op, i) => (
                    <div key={i} className="bg-[#111417]/50 border border-[#3c4b35]/20 p-5 hover:border-[#39ff14]/40 transition-all hover:bg-[#39ff14]/5 group/item cursor-pointer">
                        <div className="flex justify-between items-start mb-4">
                            <span className="text-2xl font-black font-['Space_Grotesk'] text-[#39ff14]/40 group-hover/item:text-[#39ff14] transition-colors">{op.rank}</span>
                            <span className="text-[9px] font-['Space_Grotesk'] text-[#39ff14] border border-[#39ff14]/20 px-2 py-0.5">{op.status}</span>
                        </div>
                        <h4 className="text-lg font-bold text-[#e1e2e7] mb-1 font-['Space_Grotesk'] truncate">@{op.name}</h4>
                        <div className="flex flex-col gap-2">
                           <div className="flex justify-between items-end">
                                <span className="text-[10px] text-[#baccb0] uppercase font-['Space_Grotesk']">Performans</span>
                                <span className="text-xs font-bold text-[#39ff14]">{op.points} PUAN</span>
                           </div>
                           <div className="h-1 w-full bg-white/5">
                               <div className="h-full bg-[#39ff14]" style={{ width: op.xp }}></div>
                           </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Bottom Terminal Footer */}
            <div className="mt-8 flex justify-between items-center border-t border-[#3c4b35]/20 pt-6">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#39ff14] animate-ping"></span>
                        <span className="text-[9px] font-['Space_Grotesk'] text-[#39ff14] uppercase tracking-widest">Sıralama Canlı Senkronize</span>
                    </div>
                    <span className="text-[9px] font-['Space_Grotesk'] text-[#baccb0]/40 uppercase tracking-widest hidden sm:block">PROTOCOL_REWARD_V4.0.1</span>
                </div>
                <button className="text-[10px] font-['Space_Grotesk'] text-[#e1e2e7] hover:text-[#39ff14] uppercase tracking-widest transition-all hover:gap-4 flex items-center gap-2 group/btn">
                    Tüm Operatörleri Gör <span className="material-symbols-outlined text-sm transition-transform group-hover/btn:translate-x-2">arrow_forward</span>
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
