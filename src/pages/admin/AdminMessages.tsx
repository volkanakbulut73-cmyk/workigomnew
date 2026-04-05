import React from 'react';

const AdminMessages: React.FC = () => {
  return (
    <div className="p-10 flex flex-col gap-8 text-[#e1e2e7]">
      <div className="flex flex-col gap-2">
        <span className="text-[10px] font-['Space_Grotesk'] tracking-[0.4em] text-[#39ff14]/60 uppercase">Güvenlik Segmenti // Mesajlaşma</span>
        <h2 className="text-3xl font-['Space_Grotesk'] font-bold text-[#e1e2e7] uppercase tracking-tight">Mesaj Merkezi</h2>
      </div>
      <div className="p-6 bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/20">
        <p className="text-[#baccb0] font-['Space_Grotesk'] text-sm uppercase">0 okunmamış güvenli iletişim.</p>
      </div>
    </div>
  );
};

export default AdminMessages;
