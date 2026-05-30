import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ChevronLeft, FileText, Wallet, Heart, Zap, Shield, Rocket, Users, MapPin } from 'lucide-react';
import { DBService } from '../../lib/services';
import { getCities, getDistricts } from '../../data/locations';

const MEAL_CARDS = ['Pluxee', 'Multinet Up', 'Edenred', 'Setcard', 'MetropolCard', 'Yemekmatik', 'Paye Kart'];

const TaleplerCreate = () => {
    const navigate = useNavigate();
    useAuth(); // Auth context required for session
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [city, setCity] = useState('');
    const [district, setDistrict] = useState('');
    const [mealCards, setMealCards] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const toggleMealCard = (card: string) => {
        setMealCards(prev => 
            prev.includes(card) ? prev.filter(c => c !== card) : [...prev, card]
        );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
            setError('Lütfen geçerli bir tutar girin');
            return;
        }

        if (!city || !district) {
            setError('Lütfen il ve ilçe seçin');
            return;
        }

        try {
            setLoading(true);
            setError('');

            const newTx = await DBService.createTransactionRequest(
                Number(amount),
                description || 'Paylaşım Talebi',
                mealCards,
                city,
                district
            );

            navigate(`/app/tracker/${newTx.id}`);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Hata oluştu');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900 via-[#070B1F] to-black flex flex-col items-center p-4 md:p-8 animate-in fade-in duration-700 overflow-y-auto">
            <style>{`
                .glass-card {
                    background: rgba(22, 23, 45, 0.7);
                    backdrop-filter: blur(20px);
                    border: 1px solid rgba(255, 255, 255, 0.05);
                }
                .neon-shadow-green {
                    box-shadow: 0 0 20px rgba(57, 255, 20, 0.15);
                }
                .neon-glow-top {
                    box-shadow: 0 -4px 20px rgba(57, 255, 20, 0.2);
                }
                .custom-input-bg {
                    background: rgba(10, 11, 30, 0.6);
                }
            `}</style>

            <div className="w-full max-w-5xl">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 md:mb-12 gap-6">
                    <div className="space-y-2">
                        <button
                            onClick={() => navigate(-1)}
                            className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-xs font-bold mb-4 uppercase tracking-widest"
                        >
                            <ChevronLeft size={16} />
                            Geri Dön
                        </button>
                        <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight leading-none">
                            Paylaşım Talebi <span className="text-[#39ff14]">Oluştur</span>
                        </h1>
                        <p className="text-slate-400 font-medium text-sm md:text-base">
                            Birlikte paylaşmak hem ekonomik hem eğlenceli! ✨
                        </p>
                    </div>

                    <div className="flex -space-x-3 overflow-hidden">
                        {[1, 2, 3].map((i) => (
                            <img
                                key={i}
                                className="inline-block h-10 w-10 rounded-full ring-4 ring-[#0a0b1e] object-cover"
                                src={`https://ui-avatars.com/api/?name=User+${i}&background=random&color=fff`}
                                alt=""
                            />
                        ))}
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 backdrop-blur-md border border-white/10 ring-4 ring-[#0a0b1e] text-[10px] font-bold text-[#39ff14]">
                            +12
                        </div>
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-start">
                    
                    {/* Form Side - Left */}
                    <div className="lg:col-span-7 glass-card rounded-[32px] p-6 md:p-10 neon-glow-top relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#39ff14]/50 to-transparent"></div>
                        
                        <form onSubmit={handleSubmit} className="space-y-8">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-[#39ff14]/10 rounded-lg text-[#39ff14]">
                                    <FileText size={20} />
                                </div>
                                <h3 className="text-white font-bold text-lg">Talep Detayları</h3>
                            </div>

                            {/* Amount Input */}
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block ml-1">
                                    MENÜ TUTARI (TL)
                                </label>
                                <div className="relative group">
                                    <div className="absolute left-5 top-1/2 -translate-y-1/2 text-[#39ff14] opacity-70 group-focus-within:opacity-100 transition-opacity">
                                        <Wallet size={20} />
                                    </div>
                                    <input
                                        type="number"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        placeholder="Örn: 150.00"
                                        className="w-full custom-input-bg border border-white/5 rounded-2xl py-5 pl-14 pr-12 text-xl font-bold text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-[#39ff14]/30 focus:border-[#39ff14]/30 transition-all"
                                    />
                                    <div className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-lg">
                                        ₺
                                    </div>
                                </div>

                                {/* Dynamic Discount Alert Box */}
                                {Number(amount) > 0 && (
                                    <div className="mt-4 bg-[#111226]/50 border border-indigo-500/20 rounded-2xl p-5 animate-in fade-in slide-in-from-top-2 duration-300 shadow-sm">
                                        <p className="text-slate-300 font-bold text-sm mb-1">
                                            Sizin ödeyeceğiniz tutar <span className="text-[#39ff14] font-black">{Math.round(Number(amount) * 0.90)} TL</span>'dir.
                                        </p>
                                        <p className="text-slate-500 text-[11px] font-medium leading-relaxed">
                                            Eşleşme tamamlandığında ödeme sayfasına otomatik yönlendirileceksiniz.
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Description Input */}
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block ml-1">
                                    AÇIKLAMA
                                </label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Hadi bu paylaşımı efsane yapalım! Beraber söyleyelim, kazançlı çıkalım... 🍕✨"
                                    rows={4}
                                    className="w-full custom-input-bg border border-white/5 rounded-2xl py-5 px-6 text-sm font-medium text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-[#39ff14]/30 focus:border-[#39ff14]/30 transition-all resize-none"
                                ></textarea>
                            </div>

                            {/* Meal Cards Selection */}
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block ml-1">
                                    LÜTFEN ÖDEMENİN YAPILABİLECEĞİ YEMEK KARTLARINI SEÇİN
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {MEAL_CARDS.map(card => (
                                        <button
                                            key={card}
                                            type="button"
                                            onClick={() => toggleMealCard(card)}
                                            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all border ${
                                                mealCards.includes(card) 
                                                    ? 'bg-[#39ff14]/20 border-[#39ff14] text-[#39ff14]' 
                                                    : 'custom-input-bg border-white/5 text-slate-400 hover:border-[#39ff14]/30 hover:text-slate-200'
                                            }`}
                                        >
                                            {card}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Location Selectors */}
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block ml-1 flex items-center gap-1.5">
                                    <MapPin size={12} className="text-[#39ff14]" />
                                    KONUM (İL / İLÇE)
                                </label>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="relative group">
                                        <select
                                            value={city}
                                            onChange={(e) => { setCity(e.target.value); setDistrict(''); }}
                                            className="w-full custom-input-bg border border-white/5 rounded-2xl py-4 px-5 text-sm font-bold text-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#39ff14]/30 focus:border-[#39ff14]/30 transition-all cursor-pointer"
                                        >
                                            <option value="" className="bg-white/5 backdrop-blur-md border border-white/10">İl Seçin</option>
                                            {getCities().map(c => (
                                                <option key={c} value={c} className="bg-white/5 backdrop-blur-md border border-white/10">{c}</option>
                                            ))}
                                        </select>
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[#39ff14]/50 pointer-events-none">▾</div>
                                    </div>
                                    <div className="relative group">
                                        <select
                                            value={district}
                                            onChange={(e) => setDistrict(e.target.value)}
                                            disabled={!city}
                                            className="w-full custom-input-bg border border-white/5 rounded-2xl py-4 px-5 text-sm font-bold text-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#39ff14]/30 focus:border-[#39ff14]/30 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                                        >
                                            <option value="" className="bg-white/5 backdrop-blur-md border border-white/10">İlçe Seçin</option>
                                            {city && getDistricts(city).map(d => (
                                                <option key={d} value={d} className="bg-white/5 backdrop-blur-md border border-white/10">{d}</option>
                                            ))}
                                        </select>
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[#39ff14]/50 pointer-events-none">▾</div>
                                    </div>
                                </div>
                                {city && district && (
                                    <div className="flex items-center gap-2 px-4 py-2 bg-[#39ff14]/5 border border-[#39ff14]/20 rounded-xl animate-in fade-in duration-300">
                                        <MapPin size={14} className="text-[#39ff14]" />
                                        <span className="text-[#39ff14] text-xs font-bold">{city} / {district}</span>
                                    </div>
                                )}
                            </div>

                            {error && (
                                <div className="bg-red-500/10 border border-red-500/20 px-4 py-3 rounded-xl text-red-500 text-xs font-bold leading-relaxed flex items-center gap-3">
                                    <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></div>
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-5 rounded-2xl bg-[#52796F] hover:bg-[#39ff14] text-white hover:text-[#0a0b1e] font-black text-base md:text-lg transition-all active:scale-[0.98] shadow-[0_0_15px_rgba(77,124,255,0.15)] hover:shadow-[0_10px_30px_rgba(57,255,20,0.3)] flex items-center justify-center gap-3 disabled:opacity-50"
                            >
                                {loading ? 'Oluşturuluyor...' : (
                                    <>
                                        Talebi Oluştur
                                        <Rocket size={20} />
                                    </>
                                )}
                            </button>
                        </form>
                    </div>

                    {/* Content Side - Right */}
                    <div className="lg:col-span-5 flex flex-col gap-6">
                        {/* Featured Info Card */}
                        <div className="bg-[#1C2541]/40 rounded-[32px] p-8 md:p-10 border border-white/5 flex flex-col items-center text-center group hover:border-[#39ff14]/20 transition-all duration-500 min-h-[300px] justify-center">
                            <div className="w-20 h-20 rounded-full bg-white/5 backdrop-blur-md border border-white/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-8 shadow-md group-hover:scale-110 transition-transform">
                                <Heart size={40} className="fill-current" />
                            </div>
                            <h4 className="text-white font-black text-2xl mb-4 tracking-tight">Birlikten Kuvvet Doğar</h4>
                            <p className="text-slate-400 text-sm md:text-base font-medium leading-relaxed max-w-[280px]">
                                Paylaştığın her menüde ortalama <span className="text-[#39ff14]">%30 daha fazla</span> tasarruf edersin.
                            </p>
                        </div>

                        {/* Bottom Grid Cards */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-[#1C2541]/30 rounded-[24px] p-5 border border-white/5 flex flex-col items-center text-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-[#39ff14]/10 flex items-center justify-center text-[#39ff14] mb-1">
                                    <Zap size={18} fill="currentColor" />
                                </div>
                                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">HIZLI EŞLEŞME</span>
                                <span className="text-white font-bold text-sm">~5 Dakika</span>
                            </div>
                            <div className="bg-[#1C2541]/30 rounded-[24px] p-5 border border-white/5 flex flex-col items-center text-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-[#39ff14]/10 flex items-center justify-center text-[#39ff14] mb-1">
                                    <Shield size={18} />
                                </div>
                                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">GÜVENLİ</span>
                                <span className="text-white font-bold text-sm">%100 Koruma</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Informational Chips */}
                <div className="flex flex-wrap items-center justify-center gap-3 mt-12 md:mt-16">
                    <div className="flex items-center gap-2 px-6 py-3 rounded-full bg-[#1C2541]/40 border border-white/5 text-slate-400 text-[11px] md:text-xs font-bold transition-all hover:bg-[#39ff14]/5 hover:border-[#39ff14]/20 cursor-default group">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#39ff14]/40 group-hover:bg-[#39ff14]"></div>
                        Net tutar girerek daha hızlı onay alabilirsin
                    </div>
                    <div className="flex items-center gap-2 px-6 py-3 rounded-full bg-[#1C2541]/40 border border-white/5 text-slate-400 text-[11px] md:text-xs font-bold transition-all hover:bg-[#39ff14]/5 hover:border-[#39ff14]/20 cursor-default group">
                        <Users size={14} className="group-hover:text-[#39ff14]" />
                        Arkadaşlarını davet et, ekstra puan kazan
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TaleplerCreate;
