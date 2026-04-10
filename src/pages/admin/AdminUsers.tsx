import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { Loader2, Search, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';

interface UserRow {
  id: string;
  full_name: string;
  avatar_url: string | null;
  city: string | null;
  role: string | null;
  created_at: string;
}

const AdminUsers: React.FC = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { count } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
      setTotalCount(count || 0);

      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, avatar_url, city, role, created_at')
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) throw error;
      setUsers(data || []);
    } catch (err) {
      console.error('Users fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = search.trim()
    ? users.filter(u =>
        u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
        u.city?.toLowerCase().includes(search.toLowerCase()) ||
        u.id.toLowerCase().includes(search.toLowerCase())
      )
    : users;

  const formatDate = (d: string) => new Date(d).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });

  // Son 7 gün
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const newUsersCount = users.filter(u => new Date(u.created_at) > sevenDaysAgo).length;
  const adminCount = users.filter(u => u.role === 'admin').length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={28} className="animate-spin text-[#39ff14]" />
      </div>
    );
  }

  return (
    <div className="p-10 flex flex-col gap-8 text-[#e1e2e7]">

      {/* Stats Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-2 bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/20 p-6 flex flex-col justify-between h-36 relative overflow-hidden group">
          <div className="absolute -right-4 -bottom-4 opacity-5 text-8xl font-black font-['Space_Grotesk'] group-hover:opacity-10 transition-opacity">01</div>
          <p className="text-xs font-['Space_Grotesk'] text-[#c3c6cf] tracking-widest uppercase">Toplam Kullanıcı</p>
          <div className="flex items-baseline gap-2">
            <span className="text-5xl font-['Space_Grotesk'] font-bold text-[#39ff14]">{totalCount.toLocaleString('tr-TR')}</span>
          </div>
        </div>
        <div className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/20 p-6 flex flex-col justify-between h-36 relative overflow-hidden group">
          <div className="absolute -right-4 -bottom-4 opacity-5 text-8xl font-black font-['Space_Grotesk'] group-hover:opacity-10 transition-opacity">02</div>
          <p className="text-xs font-['Space_Grotesk'] text-[#c3c6cf] tracking-widest uppercase">Yeni (7 Gün)</p>
          <span className="text-4xl font-['Space_Grotesk'] font-bold text-[#e1e2e7]">{newUsersCount}</span>
        </div>
        <div className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/20 p-6 flex flex-col justify-between h-36 relative overflow-hidden group">
          <div className="absolute -right-4 -bottom-4 opacity-5 text-8xl font-black font-['Space_Grotesk'] group-hover:opacity-10 transition-opacity">03</div>
          <p className="text-xs font-['Space_Grotesk'] text-[#c3c6cf] tracking-widest uppercase">Admin Sayısı</p>
          <span className="text-4xl font-['Space_Grotesk'] font-bold text-[#facc15]">{adminCount}</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-4 py-3 px-6 bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/20">
        <Search size={14} className="text-[#baccb0]/50" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="İsim, şehir veya ID ara..."
          className="flex-1 bg-transparent text-xs font-['Space_Grotesk'] text-[#e1e2e7] outline-none placeholder-[#baccb0]/30 tracking-wider"
        />
        <button onClick={fetchUsers} className="flex items-center gap-2 text-[10px] font-['Space_Grotesk'] text-[#39ff14] uppercase tracking-widest hover:opacity-80 transition-opacity">
          <RefreshCw size={12} /> Yenile
        </button>
      </div>

      {/* User List Table */}
      <div className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/15 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#191c1f]/50">
              <th className="px-6 py-4 text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">Kullanıcı</th>
              <th className="px-6 py-4 text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">Şehir</th>
              <th className="px-6 py-4 text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">Rol</th>
              <th className="px-6 py-4 text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">Kayıt Tarihi</th>
              <th className="px-6 py-4 text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase text-right">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#3c4b35]/5">
            {filtered.map((u, i) => (
              <tr
                key={u.id}
                onClick={() => navigate(`/admin/users/${u.id}`)}
                className={`hover:bg-[#39ff14]/5 transition-colors cursor-pointer group ${i % 2 === 1 ? 'bg-[#0c0e12]/30' : ''}`}
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-[#191c1f] border border-[#3c4b35]/30 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {u.avatar_url ? (
                        <img className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" src={u.avatar_url} alt="" />
                      ) : (
                        <span className="text-[10px] font-bold text-[#baccb0]/40">{u.full_name?.[0] || '?'}</span>
                      )}
                    </div>
                    <span className="text-sm font-medium text-white group-hover:text-[#39ff14] transition-colors">{u.full_name || 'İsimsiz'}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-xs text-[#c3c6cf]">{u.city || '—'}</td>
                <td className="px-6 py-4">
                  {u.role === 'admin' ? (
                    <span className="text-[9px] font-bold font-['Space_Grotesk'] uppercase px-2 py-0.5 bg-[#39ff14]/10 border border-[#39ff14]/30 text-[#39ff14]">ADMIN</span>
                  ) : (
                    <span className="text-[9px] font-bold font-['Space_Grotesk'] uppercase px-2 py-0.5 border border-[#3c4b35]/20 text-[#baccb0]/50">USER</span>
                  )}
                </td>
                <td className="px-6 py-4 text-xs text-[#baccb0]/50 font-mono">{formatDate(u.created_at)}</td>
                <td className="px-6 py-4 text-right">
                  <span className="text-[10px] font-['Space_Grotesk'] text-[#39ff14]/60 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                    DETAY →
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center px-2">
        <span className="text-[10px] font-['Space_Grotesk'] text-[#c3c6cf] tracking-widest uppercase">
          {totalCount.toLocaleString('tr-TR')} kayıttan {filtered.length} gösteriliyor
        </span>
      </div>
    </div>
  );
};

export default AdminUsers;
