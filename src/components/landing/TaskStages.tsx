export const TaskStages = () => {
    const steps = [
        {
            emoji: '📝',
            name: 'İlan Oluştur',
            desc: 'Talebini veya bakiyeni sisteme gir, eşleşme havuzuna katıl.',
        },
        {
            emoji: '🤝',
            name: 'Eşleşme',
            desc: 'Uygun bir kullanıcıyla otomatik olarak eşleştirme yapılır.',
        },
        {
            emoji: '🔒',
            name: 'Emanet Havuzu',
            desc: 'İşlem güvenliği için tutar emanet havuzuna aktarılır.',
        },
        {
            emoji: '📱',
            name: 'QR Tarama',
            desc: 'Eşsiz QR kodunuzu taratarak ödemeyi gerçekleştirin.',
        },
        {
            emoji: '✅',
            name: 'Transfer',
            desc: 'Onay sonrası kazanımlarınız cüzdanınıza aktarılır.',
        },
    ];

    return (
        <section id="nasil-calisir" className="py-20 md:py-28 bg-background-dark relative overflow-hidden">
            {/* Subtle top fade */}
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />

            <div className="max-w-6xl mx-auto px-6">
                {/* Section header */}
                <div className="mb-16 max-w-xl">
                    <span className="text-[12px] text-gray-500 font-body tracking-widest uppercase mb-3 block">
                        // Süreç
                    </span>
                    <h2 className="font-display text-2xl md:text-3xl font-bold text-white leading-tight">
                        Beş adımda güvenli yemek kartı paylaşımı
                    </h2>
                </div>

                {/* Steps row */}
                <div className="relative">
                    {/* Connecting gradient line — desktop only */}
                    <div className="hidden md:block absolute top-[52px] left-[10%] right-[10%] h-px z-0">
                        <div className="w-full h-full bg-gradient-to-r from-accent/50 via-primary/40 to-success/50" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-5 gap-6 md:gap-4 relative z-10">
                        {steps.map((step, i) => (
                            <div
                                key={step.name}
                                className="group flex flex-col items-center text-center"
                            >
                                {/* Step number + emoji */}
                                <div className="relative mb-5">
                                    <div className="w-[104px] h-[104px] rounded-2xl bg-white/[0.03] border border-white/[0.08] group-hover:border-white/[0.16] flex items-center justify-center text-4xl transition-all duration-300 group-hover:bg-white/[0.05] group-hover:shadow-[0_8px_40px_rgba(0,0,0,0.3)]">
                                        {step.emoji}
                                    </div>
                                    <div className="absolute -top-2 -left-2 w-6 h-6 rounded-md bg-white/[0.06] border border-white/[0.1] flex items-center justify-center">
                                        <span className="text-[10px] font-display font-bold text-gray-400">
                                            {String(i + 1).padStart(2, '0')}
                                        </span>
                                    </div>
                                </div>

                                {/* Text */}
                                <h3 className="text-sm font-semibold text-white font-body mb-2">
                                    {step.name}
                                </h3>
                                <p className="text-[12px] text-gray-500 font-body leading-relaxed max-w-[180px]">
                                    {step.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};
