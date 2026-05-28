export const Hero = () => {
    return (
        <section className="relative pt-28 pb-20 md:pt-36 md:pb-28 bg-background-light overflow-hidden min-h-[90vh] flex items-center">
            {/* Floating orbs */}
            <div className="absolute top-[15%] left-[8%] w-72 h-72 bg-primary/20 rounded-full blur-[120px] animate-blob" />
            <div className="absolute bottom-[10%] right-[5%] w-96 h-96 bg-accent/15 rounded-full blur-[140px] animate-blob animation-delay-2000" />
            <div className="absolute top-[50%] left-[50%] w-48 h-48 bg-warning/10 rounded-full blur-[100px] animate-blob animation-delay-4000" />

            {/* Subtle grid pattern */}
            <div className="absolute inset-0 opacity-[0.03]" style={{
                backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
                backgroundSize: '64px 64px'
            }} />

            <div className="max-w-6xl mx-auto px-6 relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                {/* Left: Text Content */}
                <div className="space-y-8">
                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/[0.08] bg-white/[0.03]">
                        <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                        <span className="text-[11px] text-gray-400 font-body tracking-wide">
                            Platformda <span className="text-white font-medium">847</span> aktif kullanıcı
                        </span>
                    </div>

                    {/* Headline */}
                    <h1 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold leading-[1.15] tracking-tight text-white">
                        Yemek kartını{' '}
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent via-accent/80 to-primary">
                            değere
                        </span>{' '}
                        dönüştür, birlikte kazan.
                    </h1>

                    {/* Subtitle */}
                    <p className="text-base md:text-lg text-gray-400 font-body leading-relaxed max-w-lg">
                        Kullanmadığın yemek kartı bakiyeni güvenle paylaş, indirimli ye veya workigom markette ihtiyacın olan ürünleri satınal.
                    </p>

                    {/* CTAs */}
                    <div className="flex flex-wrap gap-4 pt-2">
                        <button className="bg-primary hover:bg-primary/90 text-white font-body font-semibold text-sm px-7 py-3.5 rounded-xl transition-all duration-200 cursor-pointer shadow-[0_0_24px_rgba(255,0,122,0.25)] hover:shadow-[0_0_40px_rgba(255,0,122,0.4)]">
                            Hemen Keşfet
                        </button>
                        <button className="text-white/80 hover:text-white font-body font-medium text-sm px-7 py-3.5 rounded-xl border border-white/[0.1] hover:border-white/[0.2] bg-white/[0.03] hover:bg-white/[0.06] transition-all duration-200 cursor-pointer">
                            Nasıl Çalışır? →
                        </button>
                    </div>

                    {/* Stats */}
                    <div className="flex flex-wrap gap-8 pt-6 border-t border-white/[0.06]">
                        {[
                            { value: '15.247+', label: 'Aktif Üye' },
                            { value: '₺2.4M+', label: 'İşlem Hacmi' },
                            { value: '99.8%', label: 'Güvenli İşlem' },
                        ].map((stat) => (
                            <div key={stat.label} className="space-y-1">
                                <div className="text-xl font-display font-bold text-white">{stat.value}</div>
                                <div className="text-[11px] text-gray-500 font-body tracking-wide">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right: Flow Diagram */}
                <div className="relative flex items-center justify-center">
                    {/* Glow backdrop */}
                    <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-primary/5 rounded-3xl" />

                    <div className="relative w-full max-w-md mx-auto py-12">
                        {/* Connection line */}
                        <div className="absolute top-1/2 left-[15%] right-[15%] h-px -translate-y-1/2 z-0">
                            <div className="w-full h-full bg-gradient-to-r from-accent/60 via-primary/40 to-warning/60" />
                            <div className="absolute top-0 left-0 w-1/3 h-full bg-gradient-to-r from-white/30 to-transparent blur-[1px] animate-shimmer" style={{ backgroundSize: '200% 100%' }} />
                        </div>

                        <div className="relative z-10 flex items-center justify-between">
                            {/* Arayan (Seeker) Card */}
                            <div className="group flex flex-col items-center gap-3">
                                <div className="relative">
                                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-accent/20 to-accent/5 border border-accent/30 flex items-center justify-center text-3xl shadow-[0_8px_32px_rgba(0,240,255,0.1)] group-hover:border-accent/50 transition-all duration-300">
                                        🔍
                                    </div>
                                    <div className="absolute -top-2 -right-2 bg-background-light border border-accent/40 text-accent text-[10px] font-bold font-display px-2 py-0.5 rounded-md">
                                        ₺300
                                    </div>
                                </div>
                                <div className="text-center">
                                    <div className="text-xs font-semibold text-white font-body">Arayan</div>
                                    <div className="text-[10px] text-gray-500">İndirimli yemek</div>
                                </div>
                            </div>

                            {/* QR Code Center */}
                            <div className="flex flex-col items-center gap-2">
                                <div className="w-[72px] h-[72px] rounded-2xl bg-white/[0.04] border border-white/[0.1] flex items-center justify-center shadow-[0_8px_32px_rgba(0,0,0,0.3)] spin-3d" style={{ animationDuration: '12s' }}>
                                    <span className="material-icons text-white/80 text-3xl">qr_code_2</span>
                                </div>
                                <span className="text-[10px] text-primary font-display font-bold tracking-wider uppercase">
                                    Takas
                                </span>
                            </div>

                            {/* Paylaşan (Supporter) Card */}
                            <div className="group flex flex-col items-center gap-3">
                                <div className="relative">
                                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-warning/20 to-warning/5 border border-warning/30 flex items-center justify-center text-3xl shadow-[0_8px_32px_rgba(255,215,0,0.1)] group-hover:border-warning/50 transition-all duration-300">
                                        🤲
                                    </div>
                                    <div className="absolute -top-2 -left-2 bg-background-light border border-warning/40 text-warning text-[10px] font-bold font-display px-2 py-0.5 rounded-md">
                                        💳
                                    </div>
                                </div>
                                <div className="text-center">
                                    <div className="text-xs font-semibold text-white font-body">Paylaşan</div>
                                    <div className="text-[10px] text-gray-500">Bakiye sahibi</div>
                                </div>
                            </div>
                        </div>

                        {/* Bottom annotation */}
                        <div className="mt-10 mx-auto max-w-[280px] bg-white/[0.03] border border-white/[0.06] rounded-xl px-4 py-3 text-center">
                            <p className="text-[11px] text-gray-400 font-body leading-relaxed">
                                <span className="text-success font-medium">Emanet havuzu</span> ile korunan güvenli eşleşme sistemi
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
