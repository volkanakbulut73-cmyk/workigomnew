import { useNavigate } from 'react-router-dom';

export const Ecosystem = () => {
    const navigate = useNavigate();

    return (
        <section className="py-20 relative bg-background-light">
            <div className="container mx-auto px-4">
                <div className="bg-[#151522] border border-white/[0.06] rounded-3xl p-12 md:p-16 text-center relative overflow-hidden">
                    {/* Subtle radial glow */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-accent/[0.04] rounded-full blur-[100px] pointer-events-none"></div>

                    <h2 className="font-display text-xl md:text-2xl font-bold mb-4 relative z-10 tracking-widest">
                        Atıl bakiyen seni bekliyor
                    </h2>
                    <p className="text-gray-400 text-sm md:text-base mb-8 max-w-md mx-auto relative z-10 font-body">
                        Binlerce kişi zaten kazanıyor. Kayıt ol, ilk talebini oluştur ve topluluğa katıl.
                    </p>
                    <div className="flex gap-4 justify-center flex-wrap relative z-10">
                        <button
                            onClick={() => navigate('/register')}
                            className="bg-accent text-[#05050A] font-bold text-sm px-8 py-3.5 rounded-xl hover:brightness-110 hover:-translate-y-0.5 transition-all duration-300 hover:shadow-[0_8px_30px_rgba(0,240,255,0.25)] cursor-pointer font-body tracking-wide"
                        >
                            Ücretsiz Kayıt Ol
                        </button>
                        <button
                            onClick={() => navigate('/login')}
                            className="bg-transparent text-gray-400 border border-white/[0.06] font-bold text-sm px-8 py-3.5 rounded-xl hover:text-white hover:border-white/[0.15] hover:bg-white/[0.04] transition-all duration-300 cursor-pointer font-body"
                        >
                            Talepler'i İncele →
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
};
