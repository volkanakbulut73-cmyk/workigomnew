import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ChevronLeft, Settings, ShieldCheck, CheckCircle2, History, Award, LogOut, ChevronRight, Camera, Trash2, Save, X, MapPin, Star, Zap } from 'lucide-react';
import { DBService, SwapService } from '../lib/services';
import { formatProfileName } from '../utils/format';
import { getCities } from '../data/locations';
import GlassCard from '../components/ui/GlassCard';
import ModernButton from '../components/ui/ModernButton';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';

const Profile = () => {
    const { profile, user, signOut, refreshProfile } = useAuth();
    const navigate = useNavigate();

    const [isEditing, setIsEditing] = useState(false);
    const [fullName, setFullName] = useState('');
    const [city, setCity] = useState('İSTANBUL');
    const [phone, setPhone] = useState('+90 555 123 4567');
    const [email, setEmail] = useState('kullanici@workigom.com');
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (profile?.full_name) setFullName(profile.full_name);
        if (profile?.city) setCity(profile.city);
        else if (profile?.location) setCity(profile.location);
        if (user?.phone) setPhone(user.phone);
        if (user?.email) setEmail(user.email);
    }, [profile, user]);

    const handleSave = async () => {
        if (!user) return;
        try {
            const updates: Record<string, string | null> = { location: city.toUpperCase(), city: city };
            if (fullName.trim()) updates.full_name = fullName.trim();
            await DBService.updateProfile(user.id, updates);
            await refreshProfile();
            setIsEditing(false);
        } catch (error) {
            console.error(error);
        }
    };

    const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !user) return;

        setIsUploading(true);
        try {
            const publicUrl = await SwapService.uploadImage(file, 'images');
            await DBService.updateProfile(user.id, { avatar_url: publicUrl });
            await refreshProfile();
        } catch (error) {
            console.error('Upload failed:', error);
        } finally {
            setIsUploading(false);
        }
    };

    const handleDeleteAvatar = async () => {
        if (!user) return;
        try {
            await DBService.updateProfile(user.id, { avatar_url: null });
            await refreshProfile();
        } catch (error) {
            console.error('Delete failed:', error);
        }
    };

    const handleLogout = async () => {
        await signOut();
        navigate('/');
    };

    return (
        <div className="w-full flex flex-col gap-6 animate-in fade-in duration-700 pb-12 relative">
            
            {/* Header Banner */}
            <div className="relative w-full h-48 md:h-64 rounded-3xl overflow-hidden glass border-none">
                <div className="absolute inset-0 bg-gradient-to-br from-[#4D7CFF]/40 via-[#7A5CFF]/20 to-[#070B1F]"></div>
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#7A5CFF]/50 rounded-full blur-[80px]"></div>
                <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-[#4D7CFF]/50 rounded-full blur-[80px]"></div>

                <div className="absolute top-6 left-6 right-6 flex justify-between z-10">
                    <button onClick={() => isEditing ? setIsEditing(false) : navigate(-1)} className="w-10 h-10 rounded-full glass flex items-center justify-center text-white hover:bg-white/10 transition-colors">
                        {isEditing ? <X size={20} /> : <ChevronLeft size={20} />}
                    </button>
                    <button onClick={() => isEditing ? handleSave() : setIsEditing(true)} className="w-10 h-10 rounded-full glass flex items-center justify-center text-white hover:bg-white/10 transition-colors">
                        {isEditing ? <Save size={20} className="text-[#00FF88]" /> : <Settings size={20} />}
                    </button>
                </div>
            </div>

            {/* Profile Info Section (Overlapping Header) */}
            <div className="relative px-4 md:px-8 -mt-20 md:-mt-24 z-20 flex flex-col items-center md:items-start md:flex-row gap-6">
                
                <div className="relative group">
                    <div className={`rounded-full p-1.5 bg-gradient-to-tr from-[#4D7CFF] to-[#00FF88] shadow-[0_0_30px_rgba(77,124,255,0.4)] ${isUploading ? 'animate-pulse' : ''}`}>
                        <Avatar src={profile?.avatar_url} fallback={profile?.full_name} size="xl" className="border-4 border-[#070B1F]" />
                    </div>
                    
                    <button 
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading}
                        className="absolute bottom-2 right-2 w-10 h-10 rounded-full bg-[#00FF88] text-[#070B1F] flex items-center justify-center shadow-[0_0_15px_rgba(77,124,255,0.15)] hover:scale-110 active:scale-95 transition-transform"
                    >
                        <Camera size={18} />
                    </button>
                    {profile?.avatar_url && (
                        <button 
                            onClick={handleDeleteAvatar}
                            className="absolute bottom-2 left-2 w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center shadow-[0_0_15px_rgba(77,124,255,0.15)] hover:scale-110 active:scale-95 transition-transform opacity-0 group-hover:opacity-100"
                        >
                            <Trash2 size={14} />
                        </button>
                    )}
                    <input type="file" ref={fileInputRef} onChange={handleAvatarUpload} className="hidden" accept="image/*" />
                </div>

                <div className="flex-1 flex flex-col items-center md:items-start pt-2 md:pt-24 text-center md:text-left">
                    <div className="flex items-center gap-2 mb-1">
                        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                            {formatProfileName(profile?.full_name)}
                        </h1>
                        <CheckCircle2 className="text-[#4D7CFF]" size={24} />
                    </div>
                    <p className="text-[#A9B2D0] font-medium flex items-center gap-1">
                        <MapPin size={14} /> {isEditing ? city : (profile?.location || 'İSTANBUL')}
                    </p>
                    
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mt-4">
                        <Badge variant="premium"><Award size={12} className="mr-1" /> Elit Üye</Badge>
                        <Badge variant="success">Güven Skoru: 98/100</Badge>
                        <Badge variant="primary">Seviye 42</Badge>
                    </div>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 px-4 md:px-8 mt-4">
                
                {/* Left Column: Stats & Gamification */}
                <div className="flex flex-col gap-6">
                    <GlassCard className="p-6">
                        <h3 className="font-bold text-lg text-white mb-4 flex items-center gap-2">
                            <Zap className="text-[#00FF88]" size={20} /> İlerleme Durumu
                        </h3>
                        
                        <div className="mb-6">
                            <div className="flex justify-between items-end mb-2">
                                <div>
                                    <p className="text-[11px] font-bold text-[#A9B2D0] uppercase tracking-wider">Mevcut XP</p>
                                    <p className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">8,450</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[11px] font-bold text-[#A9B2D0] uppercase tracking-wider">Sonraki Seviye</p>
                                    <p className="text-sm font-bold text-[#4D7CFF]">10,000 XP</p>
                                </div>
                            </div>
                            <div className="w-full bg-white/5 h-2.5 rounded-full overflow-hidden">
                                <div className="bg-gradient-to-r from-[#4D7CFF] to-[#00FF88] w-[84.5%] h-full rounded-full shadow-[0_0_10px_rgba(0,255,136,0.5)]"></div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                                <p className="text-[10px] text-[#A9B2D0] uppercase font-bold tracking-wider mb-1">İşlem Hacmi</p>
                                <p className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">₺12.4K</p>
                            </div>
                            <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                                <p className="text-[10px] text-[#A9B2D0] uppercase font-bold tracking-wider mb-1">Başarılı İşlem</p>
                                <p className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">142</p>
                            </div>
                        </div>
                    </GlassCard>

                    <GlassCard className="p-6">
                        <h3 className="font-bold text-lg text-white mb-4 flex items-center gap-2">
                            <Award className="text-[#FFD700]" size={20} /> Rozetler
                        </h3>
                        <div className="flex flex-wrap gap-3">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#FFD700]/20 to-[#FFA500]/20 border border-[#FFD700]/30 flex items-center justify-center shadow-[0_0_15px_rgba(255,215,0,0.15)] group relative cursor-pointer hover:scale-110 transition-transform">
                                <Award className="text-[#FFD700]" size={24} />
                            </div>
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#4D7CFF]/20 to-[#7A5CFF]/20 border border-[#4D7CFF]/30 flex items-center justify-center group relative cursor-pointer hover:scale-110 transition-transform">
                                <Star className="text-[#4D7CFF]" size={24} />
                            </div>
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#00FF88]/20 to-teal-500/20 border border-[#00FF88]/30 flex items-center justify-center group relative cursor-pointer hover:scale-110 transition-transform">
                                <ShieldCheck className="text-[#00FF88]" size={24} />
                            </div>
                            <div className="w-12 h-12 rounded-xl border-2 border-dashed border-white/10 flex items-center justify-center opacity-50">
                                <span className="text-white/50 text-xs font-bold">+3</span>
                            </div>
                        </div>
                    </GlassCard>
                </div>

                {/* Right Column: Editing or History */}
                <div className="lg:col-span-2">
                    {isEditing ? (
                        <GlassCard className="p-6 md:p-8 border-[#4D7CFF]/30">
                            <h3 className="text-xl font-bold text-white mb-6">Profili Düzenle</h3>
                            <div className="space-y-5">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div>
                                        <label className="text-xs font-bold text-[#A9B2D0] uppercase tracking-wider mb-2 block">Ad Soyad</label>
                                        <input
                                            type="text"
                                            value={fullName}
                                            onChange={(e) => setFullName(e.target.value)}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#4D7CFF] focus:ring-1 focus:ring-[#4D7CFF] outline-none transition-all"
                                            placeholder="İsim Soyisim"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-[#A9B2D0] uppercase tracking-wider mb-2 block">Şehir</label>
                                        <div className="relative">
                                            <select
                                                value={city}
                                                onChange={(e) => setCity(e.target.value)}
                                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#4D7CFF] focus:ring-1 focus:ring-[#4D7CFF] outline-none transition-all appearance-none cursor-pointer"
                                            >
                                                <option value="">İl Seçin</option>
                                                {getCities().map(c => <option key={c} value={c}>{c}</option>)}
                                            </select>
                                            <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A9B2D0] rotate-90 pointer-events-none" size={16} />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-[#A9B2D0] uppercase tracking-wider mb-2 block">Telefon Numarası</label>
                                        <input
                                            type="text"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#4D7CFF] focus:ring-1 focus:ring-[#4D7CFF] outline-none transition-all"
                                            placeholder="+90 555 123 4567"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-[#A9B2D0] uppercase tracking-wider mb-2 block">E-Posta Adresi</label>
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#4D7CFF] focus:ring-1 focus:ring-[#4D7CFF] outline-none transition-all"
                                            placeholder="ornek@domain.com"
                                        />
                                    </div>
                                </div>
                                <div className="pt-4 flex justify-end">
                                    <ModernButton variant="primary" size="lg" onClick={handleSave} leftIcon={<Save size={18} />}>
                                        Değişiklikleri Kaydet
                                    </ModernButton>
                                </div>
                            </div>
                        </GlassCard>
                    ) : (
                        <div className="flex flex-col gap-6">
                            <GlassCard className="p-6">
                                <div className="flex justify-between items-center mb-6">
                                    <h3 className="font-bold text-lg bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400 flex items-center gap-2">
                                        <Settings className="text-[#4D7CFF]" size={20} /> Hesap Bilgileri
                                    </h3>
                                    <button onClick={() => setIsEditing(true)} className="text-xs font-bold text-[#4D7CFF] hover:text-white transition-colors uppercase tracking-wider">Düzenle</button>
                                </div>
                                <div className="space-y-4">
                                    <div className="flex flex-col md:flex-row justify-between gap-4 border-b border-white/5 pb-4">
                                        <div className="flex-1">
                                            <p className="text-[10px] text-[#A9B2D0] font-bold uppercase tracking-widest mb-1">E-Posta Adresi</p>
                                            <p className="text-sm font-medium text-white">{email || 'Belirtilmemiş'}</p>
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-[10px] text-[#A9B2D0] font-bold uppercase tracking-widest mb-1">Telefon Numarası</p>
                                            <p className="text-sm font-medium text-white">{phone || 'Belirtilmemiş'}</p>
                                        </div>
                                    </div>
                                    
                                    <div className="border-b border-white/5 pb-4">
                                        <p className="text-[10px] text-[#A9B2D0] font-bold uppercase tracking-widest mb-1">Yaşadığı Şehir</p>
                                        <h2 className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400 flex items-center gap-2">
                                            <MapPin size={14} className="text-[#00FF88]" /> {city || profile?.location || 'Belirtilmemiş'}
                                        </h2>
                                    </div>

                                    <div>
                                        <p className="text-[10px] text-[#A9B2D0] font-bold uppercase tracking-widest mb-2">Ödeme Alınacak IBAN</p>
                                        <div className="flex items-center gap-3">
                                            <div className="flex-1 bg-[#070B1F] border border-white/10 rounded-xl px-4 py-3 flex items-center">
                                                <span className="text-sm font-mono text-white truncate">TR76 3000 1234 5678 9012 345</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </GlassCard>
                            <GlassCard className="p-6">
                                <div className="flex justify-between items-center mb-6">
                                    <h3 className="font-bold text-lg bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400 flex items-center gap-2">
                                        <History className="text-[#4D7CFF]" size={20} /> Son İşlemler
                                    </h3>
                                    <button className="text-xs font-bold text-[#4D7CFF] hover:text-white transition-colors uppercase tracking-wider">Tümü</button>
                                </div>
                                <div className="space-y-3">
                                    {[1, 2, 3].map((_, i) => (
                                        <div key={i} className="flex items-center justify-between p-4 rounded-xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/10 group cursor-pointer">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-full bg-[#4D7CFF]/10 text-[#4D7CFF] flex items-center justify-center group-hover:scale-110 transition-transform">
                                                    <Star size={18} />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-white">Yemek Kartı Alımı</p>
                                                    <p className="text-xs text-[#A9B2D0]">Bugün, 14:30</p>
                                                </div>
                                            </div>
                                            <p className="font-bold text-[#00FF88]">+₺150.00</p>
                                        </div>
                                    ))}
                                </div>
                            </GlassCard>

                            <GlassCard className="p-2 overflow-hidden border-none bg-gradient-to-r from-red-500/10 to-red-900/10 hover:from-red-500/20 hover:to-red-900/20 transition-all cursor-pointer">
                                <button onClick={handleLogout} className="w-full py-4 flex items-center justify-center gap-2 text-red-400 font-bold">
                                    <LogOut size={20} /> Çıkış Yap
                                </button>
                            </GlassCard>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Profile;
