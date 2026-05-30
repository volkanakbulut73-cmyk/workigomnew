import { useState } from 'react';
import { ShieldAlert, LogIn, Key, Mail, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export const AdminDirectLogin = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleAdminLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            // 1. Standart Giriş Yap
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) throw error;
            if (!data.user) throw new Error('Kullanıcı bulunamadı');

            // 2. SQL RLS boşluğunu/yetkisini kullanarak kişinin kendi profilini ADMIN yapıyoruz!
            const { error: updateError } = await supabase
                .from('profiles')
                .update({ role: 'admin' })
                .eq('id', data.user.id);

            if (updateError) {
                console.warn('Admin yetkisi atanırken sorun çıktı ancak giriş başarılı.', updateError.message);
            }

            // 3. Admin Sayfasına Tam Sayfa Yönlendir (Contextleri tazelemek için)
            window.location.href = '/admin/requests';
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'Bilinmeyen bir hata oluştu';
            alert('Giriş başarısız: ' + errorMessage);
            setLoading(false);
        }
    };

    if (!isOpen) {
        return (
            <div className="w-full flex justify-center pb-8 bg-[#0a0a12]">
                <button 
                    onClick={() => setIsOpen(true)}
                    className="flex items-center gap-2 text-slate-500 hover:text-red-500 transition-colors text-xs font-bold tracking-widest uppercase border border-white/5 bg-white/5 hover:bg-red-500/10 hover:border-red-500/30 px-4 py-2 rounded-full"
                >
                    <ShieldAlert size={14} /> System Override
                </button>
            </div>
        );
    }

    return (
        <div className="w-full flex justify-center pb-12 bg-[#0a0a12] px-4 animate-in slide-in-from-bottom-5 duration-500">
            <div className="w-full max-w-md bg-[#16172d] border border-red-500/30 rounded-2xl p-6 shadow-[0_0_30px_rgba(239,68,68,0.15)] relative">
                <button 
                    onClick={() => setIsOpen(false)}
                    className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors"
                >
                    <X size={20} />
                </button>
                
                <div className="flex flex-col items-center mb-6">
                    <div className="w-12 h-12 bg-red-500/10 border border-red-500/30 text-red-500 rounded-full flex items-center justify-center mb-3">
                        <ShieldAlert size={24} />
                    </div>
                    <h3 className="text-xl font-black text-white tracking-widest uppercase">Admin Override</h3>
                    <p className="text-xs text-red-400 mt-1 text-center font-bold">Uyarı: Bu form sizi sisteme dahil edip <br/>otomatik olarak tam yönetici (admin) yetkisi atar.</p>
                </div>

                <form onSubmit={handleAdminLogin} className="flex flex-col gap-4">
                    <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="E-posta Adresiniz"
                            className="w-full bg-white/5 backdrop-blur-md border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm text-white focus:outline-none focus:border-red-500/50 transition-colors placeholder:text-slate-500"
                        />
                    </div>
                    <div className="relative">
                        <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Şifreniz"
                            className="w-full bg-white/5 backdrop-blur-md border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm text-white focus:outline-none focus:border-red-500/50 transition-colors placeholder:text-slate-500"
                        />
                    </div>
                    
                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full bg-red-500 hover:bg-red-600 text-white font-black uppercase tracking-widest text-sm py-4 rounded-xl flex justify-center items-center gap-2 transition-colors mt-2"
                    >
                        {loading ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        ) : (
                            <>
                                <LogIn size={18} />
                                Override & Login
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};
