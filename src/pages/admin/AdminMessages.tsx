import React, { useEffect, useState, useRef } from 'react';
import { supabase } from '../../lib/supabase';
import {
  Send, Users, User, Search, CheckCircle2, Loader2,
  Radio, Bell, AlertTriangle, ChevronDown, X, Megaphone
} from 'lucide-react';

interface ProfileRow {
  id: string;
  full_name: string;
  avatar_url: string | null;
  city: string | null;
}

interface SentMessage {
  id: string;
  title: string;
  content: string;
  type: string;
  target: string; // 'all' or user name
  targetCount: number;
  created_at: string;
}

const AdminMessages: React.FC = () => {
  // Form
  const [mode, setMode] = useState<'single' | 'all'>('single');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [msgType, setMsgType] = useState<'system' | 'transaction'>('system');

  // User picker
  const [users, setUsers] = useState<ProfileRow[]>([]);
  const [selectedUser, setSelectedUser] = useState<ProfileRow | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // State
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<SentMessage[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);

  useEffect(() => {
    fetchUsers();
    loadHistory();
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const fetchUsers = async () => {
    const { data, error, count } = await supabase
      .from('profiles')
      .select('id, full_name, avatar_url, city', { count: 'exact' })
      .order('full_name', { ascending: true })
      .limit(500);
    if (!error && data) {
      setUsers(data);
      setTotalUsers(count || data.length);
    }
  };

  const loadHistory = () => {
    const stored = localStorage.getItem('admin_msg_history');
    if (stored) {
      try { setHistory(JSON.parse(stored)); } catch { /* ignore */ }
    }
  };

  const saveHistory = (item: SentMessage) => {
    const updated = [item, ...history].slice(0, 50);
    setHistory(updated);
    localStorage.setItem('admin_msg_history', JSON.stringify(updated));
  };

  const filteredUsers = searchQuery.trim()
    ? users.filter(u =>
        u.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.id.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : users;

  const handleSend = async () => {
    if (!title.trim()) { setError('Başlık boş olamaz'); return; }
    if (!content.trim()) { setError('Mesaj içeriği boş olamaz'); return; }
    if (mode === 'single' && !selectedUser) { setError('Bir kullanıcı seçmelisiniz'); return; }

    setSending(true);
    setError(null);
    setSuccess(null);

    try {
      if (mode === 'single' && selectedUser) {
        // Tek kullanıcıya bildirim
        const { error: insertErr } = await supabase
          .from('notifications')
          .insert({
            user_id: selectedUser.id,
            type: msgType,
            title: title.trim(),
            content: content.trim(),
            read: false,
          });
        if (insertErr) throw insertErr;

        saveHistory({
          id: crypto.randomUUID(),
          title: title.trim(),
          content: content.trim(),
          type: msgType,
          target: selectedUser.full_name,
          targetCount: 1,
          created_at: new Date().toISOString(),
        });

        setSuccess(`"${selectedUser.full_name}" kullanıcısına bildirim gönderildi.`);
      } else {
        // Tüm kullanıcılara toplu bildirim
        const rows = users.map(u => ({
          user_id: u.id,
          type: msgType,
          title: title.trim(),
          content: content.trim(),
          read: false,
        }));

        // Batch insert (Supabase supports bulk)
        const { error: insertErr } = await supabase
          .from('notifications')
          .insert(rows);
        if (insertErr) throw insertErr;

        saveHistory({
          id: crypto.randomUUID(),
          title: title.trim(),
          content: content.trim(),
          type: msgType,
          target: 'TÜM_KULLANICILAR',
          targetCount: users.length,
          created_at: new Date().toISOString(),
        });

        setSuccess(`${users.length} kullanıcıya toplu bildirim gönderildi.`);
      }

      // Reset form
      setTitle('');
      setContent('');
      setSelectedUser(null);
      setSearchQuery('');
    } catch (err: unknown) {
      setError((err as Error).message || 'Gönderme hatası');
    } finally {
      setSending(false);
    }
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  return (
    <div className="p-10 space-y-8 text-[#e1e2e7]">

      {/* ═══ HEADER ═══ */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-['Space_Grotesk'] tracking-[0.4em] text-[#39ff14]/60 uppercase">
            Güvenlik Segmenti // İletişim
          </span>
          <h2 className="text-3xl font-['Space_Grotesk'] font-bold text-[#e1e2e7] uppercase tracking-tight">
            Mesaj Merkezi
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-3 py-1 border border-[#3c4b35]/30 text-[10px] font-['Space_Grotesk'] text-[#baccb0]">
            <Users size={10} className="inline mr-1" /> {totalUsers} KAYITLI_KULLANICI
          </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-8">

        {/* ═══ LEFT: MESSAGE COMPOSER (8 col) ═══ */}
        <div className="col-span-8 space-y-6">

          {/* Mode Selector */}
          <div className="flex gap-0">
            <button
              onClick={() => setMode('single')}
              className={`flex items-center gap-2 px-6 py-3 text-[10px] font-bold font-['Space_Grotesk'] uppercase tracking-widest transition-all duration-200 border border-[#3c4b35]/20
                ${mode === 'single'
                  ? 'text-[#39ff14] bg-[#39ff14]/5 border-b-2 border-b-[#39ff14]'
                  : 'text-[#baccb0]/50 hover:text-[#baccb0]'
                }`}
            >
              <User size={12} /> TEK_KULLANICI
            </button>
            <button
              onClick={() => { setMode('all'); setSelectedUser(null); setSearchQuery(''); }}
              className={`flex items-center gap-2 px-6 py-3 text-[10px] font-bold font-['Space_Grotesk'] uppercase tracking-widest transition-all duration-200 border border-[#3c4b35]/20
                ${mode === 'all'
                  ? 'text-[#39ff14] bg-[#39ff14]/5 border-b-2 border-b-[#39ff14]'
                  : 'text-[#baccb0]/50 hover:text-[#baccb0]'
                }`}
            >
              <Megaphone size={12} /> TOPLU_DUYURU
            </button>
          </div>

          {/* Composer Card */}
          <div className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/15 p-8 space-y-6">

            {/* User Picker (only for single mode) */}
            {mode === 'single' && (
              <div className="space-y-2" ref={dropdownRef}>
                <label className="text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">
                  Hedef Kullanıcı
                </label>
                {selectedUser ? (
                  <div className="flex items-center justify-between px-4 py-3 bg-[#191c1f] border border-[#39ff14]/30">
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 bg-[#282a2e] flex items-center justify-center overflow-hidden">
                        {selectedUser.avatar_url ? (
                          <img src={selectedUser.avatar_url} className="w-full h-full object-cover" alt="" />
                        ) : (
                          <User size={12} className="text-[#baccb0]/40" />
                        )}
                      </div>
                      <div>
                        <span className="text-xs font-bold text-white">{selectedUser.full_name}</span>
                        <span className="text-[10px] text-[#baccb0]/40 ml-2">{selectedUser.city || ''}</span>
                      </div>
                    </div>
                    <button onClick={() => { setSelectedUser(null); setSearchQuery(''); }}
                            className="text-[#c50015] hover:text-red-400">
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div className="relative">
                    <div className="flex items-center px-4 py-3 bg-[#191c1f] border border-[#3c4b35]/30 focus-within:border-[#39ff14]/50 transition-colors">
                      <Search size={14} className="text-[#baccb0]/40 mr-2" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => { setSearchQuery(e.target.value); setShowDropdown(true); }}
                        onFocus={() => setShowDropdown(true)}
                        placeholder="İsim, şehir veya ID ile ara..."
                        className="flex-1 bg-transparent text-xs font-['Space_Grotesk'] text-white outline-none placeholder-[#baccb0]/30"
                      />
                      <ChevronDown size={12} className="text-[#baccb0]/30" />
                    </div>
                    {showDropdown && (
                      <div className="absolute z-50 top-full left-0 right-0 mt-1 max-h-60 overflow-y-auto bg-[#191c1f] border border-[#3c4b35]/30 shadow-[0_0_20px_rgba(77,124,255,0.2)]">
                        {filteredUsers.length === 0 ? (
                          <div className="px-4 py-6 text-center text-[#baccb0]/40 text-xs font-['Space_Grotesk']">
                            Kullanıcı bulunamadı
                          </div>
                        ) : (
                          filteredUsers.slice(0, 20).map(u => (
                            <button
                              key={u.id}
                              onClick={() => { setSelectedUser(u); setShowDropdown(false); setSearchQuery(''); }}
                              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#39ff14]/5 transition-colors text-left"
                            >
                              <div className="w-6 h-6 bg-[#282a2e] flex items-center justify-center overflow-hidden flex-shrink-0">
                                {u.avatar_url ? (
                                  <img src={u.avatar_url} className="w-full h-full object-cover" alt="" />
                                ) : (
                                  <span className="text-[9px] font-bold text-[#baccb0]/40">{u.full_name?.[0]}</span>
                                )}
                              </div>
                              <div>
                                <span className="text-xs text-white font-medium">{u.full_name}</span>
                                {u.city && <span className="text-[10px] text-[#baccb0]/40 ml-2">{u.city}</span>}
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* All users banner */}
            {mode === 'all' && (
              <div className="flex items-center gap-4 px-4 py-3 bg-[#39ff14]/5 border border-[#39ff14]/20">
                <Radio size={16} className="text-[#39ff14] animate-pulse" />
                <div>
                  <span className="text-xs font-bold text-[#39ff14]">TOPLU DUYURU MODU</span>
                  <p className="text-[10px] text-[#baccb0]/60 mt-0.5">
                    Bu mesaj {totalUsers} kayıtlı kullanıcının tamamına gönderilecek.
                  </p>
                </div>
              </div>
            )}

            {/* Type selector */}
            <div className="space-y-2">
              <label className="text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">
                Bildirim Türü
              </label>
              <div className="flex gap-3">
                <button
                  onClick={() => setMsgType('system')}
                  className={`flex items-center gap-2 px-4 py-2 text-[10px] font-bold font-['Space_Grotesk'] uppercase border transition-all
                    ${msgType === 'system'
                      ? 'border-[#39ff14]/50 text-[#39ff14] bg-[#39ff14]/5'
                      : 'border-[#3c4b35]/30 text-[#baccb0]/50 hover:border-[#baccb0]/30'
                    }`}
                >
                  <Bell size={12} /> SİSTEM
                </button>
                <button
                  onClick={() => setMsgType('transaction')}
                  className={`flex items-center gap-2 px-4 py-2 text-[10px] font-bold font-['Space_Grotesk'] uppercase border transition-all
                    ${msgType === 'transaction'
                      ? 'border-[#39ff14]/50 text-[#39ff14] bg-[#39ff14]/5'
                      : 'border-[#3c4b35]/30 text-[#baccb0]/50 hover:border-[#baccb0]/30'
                    }`}
                >
                  <AlertTriangle size={12} /> İŞLEM
                </button>
              </div>
            </div>

            {/* Title */}
            <div className="space-y-2">
              <label className="text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">
                Başlık
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Bildirim başlığı..."
                className="w-full px-4 py-3 bg-[#191c1f] border border-[#3c4b35]/30 text-sm font-['Space_Grotesk'] text-white outline-none focus:border-[#39ff14]/50 transition-colors placeholder-[#baccb0]/30"
              />
            </div>

            {/* Content */}
            <div className="space-y-2">
              <label className="text-[10px] font-['Space_Grotesk'] text-[#baccb0]/60 tracking-widest uppercase">
                Mesaj İçeriği
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Mesaj içeriğini yazın..."
                rows={5}
                className="w-full px-4 py-3 bg-[#191c1f] border border-[#3c4b35]/30 text-sm font-['Space_Grotesk'] text-white outline-none focus:border-[#39ff14]/50 transition-colors placeholder-[#baccb0]/30 resize-none"
              />
            </div>

            {/* Feedback */}
            {error && (
              <div className="flex items-center gap-2 px-4 py-3 bg-[#c50015]/10 border border-[#c50015]/30 text-[#c50015] text-xs font-['Space_Grotesk']">
                <AlertTriangle size={14} /> {error}
              </div>
            )}
            {success && (
              <div className="flex items-center gap-2 px-4 py-3 bg-[#39ff14]/10 border border-[#39ff14]/30 text-[#39ff14] text-xs font-['Space_Grotesk']">
                <CheckCircle2 size={14} /> {success}
              </div>
            )}

            {/* Send Button */}
            <button
              onClick={handleSend}
              disabled={sending}
              className={`w-full py-4 font-['Space_Grotesk'] font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all
                ${mode === 'all'
                  ? 'bg-gradient-to-r from-[#c50015] to-[#ff3b30] text-white hover:brightness-110'
                  : 'bg-[#39ff14] text-[#022100] hover:brightness-110'
                }
                ${sending ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {sending ? (
                <><Loader2 size={14} className="animate-spin" /> GÖNDERİLİYOR...</>
              ) : (
                <><Send size={14} /> {mode === 'all' ? `${totalUsers} KULLANICIYA GÖNDER` : 'BİLDİRİM GÖNDER'}</>
              )}
            </button>
          </div>
        </div>

        {/* ═══ RIGHT: SENT HISTORY (4 col) ═══ */}
        <div className="col-span-4 space-y-6">
          <div className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/15 overflow-hidden">
            <div className="px-6 py-4 border-b border-[#3c4b35]/10 flex items-center gap-2">
              <Bell size={14} className="text-[#39ff14]" />
              <h3 className="font-['Space_Grotesk'] font-bold text-[10px] tracking-widest text-white uppercase">
                GÖNDERİM_GEÇMİŞİ
              </h3>
            </div>

            <div className="max-h-[600px] overflow-y-auto divide-y divide-[#3c4b35]/5">
              {history.length === 0 ? (
                <div className="px-6 py-12 text-center text-[#baccb0]/30 text-xs font-['Space_Grotesk'] uppercase">
                  Henüz gönderim yok
                </div>
              ) : (
                history.map((h) => (
                  <div key={h.id} className="px-6 py-4 hover:bg-[#39ff14]/[0.02] transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-[9px] font-bold font-['Space_Grotesk'] uppercase px-2 py-0.5 border
                        ${h.target === 'TÜM_KULLANICILAR'
                          ? 'border-[#c50015]/30 text-[#c50015] bg-[#c50015]/5'
                          : 'border-[#06b6d4]/30 text-[#06b6d4] bg-[#06b6d4]/5'
                        }`}>
                        {h.target === 'TÜM_KULLANICILAR' ? `TOPLU (${h.targetCount})` : 'TEK'}
                      </span>
                      <span className="text-[9px] text-[#baccb0]/30 font-mono">{formatDate(h.created_at)}</span>
                    </div>
                    <p className="text-xs font-bold text-white mb-1 truncate">{h.title}</p>
                    <p className="text-[10px] text-[#baccb0]/50 truncate">{h.content}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <User size={9} className="text-[#baccb0]/30" />
                      <span className="text-[9px] text-[#baccb0]/40">{h.target}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Info Card */}
          <div className="bg-[#1d2023]/60 backdrop-blur-xl border border-[#3c4b35]/15 p-6">
            <h4 className="text-[10px] font-bold font-['Space_Grotesk'] text-[#39ff14]/60 uppercase tracking-wider mb-3">
              BİLGİ_NOTU
            </h4>
            <ul className="space-y-2 text-[10px] text-[#baccb0]/50 font-['Space_Grotesk']">
              <li className="flex gap-2">
                <span className="text-[#39ff14]">►</span>
                <span>Gönderilen bildirimler kullanıcının <strong className="text-white">Bildirim</strong> sekmesinde görünür.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-[#39ff14]">►</span>
                <span><strong className="text-white">Sistem</strong> türü genel duyurular için, <strong className="text-white">İşlem</strong> türü finansal bildirimler içindir.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-[#c50015]">►</span>
                <span><strong className="text-[#c50015]">Toplu duyuru</strong> geri alınamaz. Dikkatli kullanın.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminMessages;
