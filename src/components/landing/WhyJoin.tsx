export const WhyJoin = () => {
    return (
        <section id="ozellikler" className="py-20 md:py-28 bg-background-light relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />

            <div className="max-w-6xl mx-auto px-6">
                {/* Section header */}
                <div className="mb-14 max-w-xl">
                    <span className="text-[12px] text-gray-500 font-body tracking-widest uppercase mb-3 block">
                        // Neden Workigom
                    </span>
                    <h2 className="font-display text-2xl md:text-3xl font-bold text-white leading-tight">
                        Tasarruf, güvenlik ve topluluk bir arada
                    </h2>
                </div>

                {/* Bento Grid — 12 col system */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    {/* Card 1: Wide — Tasarruf */}
                    <div className="md:col-span-7 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-7 relative overflow-hidden group hover:border-white/[0.14] transition-all duration-300">
                        <div className="absolute top-0 right-0 w-48 h-48 bg-success/5 rounded-full blur-[80px] group-hover:bg-success/10 transition-colors duration-500" />
                        <div className="relative z-10">
                            <div className="text-3xl mb-4">💰</div>
                            <h3 className="text-lg font-semibold text-white font-body mb-3">
                                Her işlemde %10-25 kâr
                            </h3>
                            <p className="text-[13px] text-gray-400 font-body leading-relaxed mb-6 max-w-md">
                                Yemek kartı bakiyeni paylaşarak nakit hediye kazan. hemde paylaşım arayan taraf da indirimli yiyor — iki taraf da kazanıyor.
                            </p>
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-success/[0.08] border border-success/20">
                                <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                                <span className="text-[11px] text-success/90 font-body font-medium">
                                    Bugün 342 işlem tamamlandı
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Card 2: Narrow — Emanet */}
                    <div className="md:col-span-5 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-7 relative overflow-hidden group hover:border-white/[0.14] transition-all duration-300">
                        <div className="absolute bottom-0 left-0 w-40 h-40 bg-accent/5 rounded-full blur-[80px] group-hover:bg-accent/10 transition-colors duration-500" />
                        <div className="relative z-10">
                            <div className="text-3xl mb-4">🛡️</div>
                            <h3 className="text-lg font-semibold text-white font-body mb-3">
                                Emanet sistemiyle sıfır risk
                            </h3>
                            <p className="text-[13px] text-gray-400 font-body leading-relaxed mb-5">
                                Paranız emanet havuzunda güvende. İşlem tamamlanana kadar tutar çekilemez — her iki taraf da koruma altında.
                            </p>
                            {/* Shield visual */}
                            <div className="flex items-center gap-3">
                                {['Havuz', 'Doğrulama', 'Onay'].map((tag) => (
                                    <span
                                        key={tag}
                                        className="text-[10px] text-gray-500 font-body px-2.5 py-1 rounded-md border border-white/[0.06] bg-white/[0.02]"
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Card 3: Narrow — Market */}
                    <div className="md:col-span-5 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-7 relative overflow-hidden group hover:border-white/[0.14] transition-all duration-300">
                        <div className="absolute top-0 left-0 w-40 h-40 bg-warning/5 rounded-full blur-[80px] group-hover:bg-warning/10 transition-colors duration-500" />
                        <div className="relative z-10">
                            <div className="text-3xl mb-4">🏪</div>
                            <h3 className="text-lg font-semibold text-white font-body mb-4">
                                Workigom Market
                            </h3>
                            {/* Mini product listing */}
                            <div className="space-y-2.5">
                                {[
                                    { name: 'Bluetooth Tripod', price: '₺400', tag: 'Elektronik' },
                                    { name: 'Erkek Deri Mont', price: '₺6.000', tag: 'Giyim' },
                                    { name: 'Taze Kaşar', price: '₺250', tag: 'Gıda' },
                                ].map((item) => (
                                    <div
                                        key={item.name}
                                        className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-white/[0.02] border border-white/[0.05] group-hover:border-white/[0.08] transition-colors"
                                    >
                                        <div className="flex items-center gap-3">
                                            <span className="text-[10px] text-gray-500 font-body px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/[0.06]">
                                                {item.tag}
                                            </span>
                                            <span className="text-[13px] text-gray-300 font-body">
                                                {item.name}
                                            </span>
                                        </div>
                                        <span className="text-[13px] text-accent font-semibold font-body">
                                            {item.price}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Card 4: Wide — Muhabbet Odaları (Chat) */}
                    <div className="md:col-span-7 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-7 relative overflow-hidden group hover:border-white/[0.14] transition-all duration-300">
                        <div className="absolute bottom-0 right-0 w-48 h-48 bg-primary/5 rounded-full blur-[80px] group-hover:bg-primary/10 transition-colors duration-500" />
                        <div className="relative z-10">
                            <div className="text-3xl mb-4">💬</div>
                            <h3 className="text-lg font-semibold text-white font-body mb-5">
                                Muhabbet Odaları
                            </h3>
                            {/* Chat preview */}
                            <div className="space-y-3 max-w-lg">
                                {/* User message */}
                                <div className="flex items-start gap-3">
                                    <div className="w-7 h-7 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center text-xs shrink-0">
                                        👤
                                    </div>
                                    <div className="bg-white/[0.04] border border-white/[0.06] rounded-xl rounded-tl-sm px-4 py-2.5">
                                        <p className="text-[12px] text-gray-300 font-body leading-relaxed">
                                            <span className="text-accent font-medium">@workigom</span>{' '}
                                            bugün en popüler yemek kartı hangisi?
                                        </p>
                                    </div>
                                </div>
                                {/* AI response */}
                                <div className="flex items-start gap-3">
                                    <div className="w-7 h-7 rounded-lg bg-accent/20 border border-accent/30 flex items-center justify-center text-xs shrink-0">
                                        🤖
                                    </div>
                                    <div className="bg-accent/[0.04] border border-accent/[0.1] rounded-xl rounded-tl-sm px-4 py-2.5">
                                        <p className="text-[12px] text-gray-300 font-body leading-relaxed">
                                            Yemek harcamanı bu ay içinde workigom paylaşımcıları ile paylaşarak yaparsan{' '}
                                            <span className="text-success font-medium">% 50 tasarruf</span> edersin
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
