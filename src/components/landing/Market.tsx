import { useState } from 'react';

const products = [
    {
        name: 'Siyah Renk Işıklı Bluetooth Kumandalı Tripod',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCeo1SVb0wxTo0ZBgFAyRADX_DPldGY1havj4npx-KzQP4UDCmDpLfTtpnBbg6uMiRu7dt7vFBIKt88hEumN7BF5w8I2JQB90sxTGWZGAXF3Qmy-2QumeWXUpDrbiJe6rPwC5mXqbbP725M1qrj_89nYS3Zxa1Yfx0tkOKfzwjxTZ40mS-1Pz2HFUzRkCsEXZhIRQgK-hEnMU8L81EjdKYUVo2JWu37V0-qGEw1ifaSS5O5CKsvAAtfSMXZ2pwROqO4m4id2St0Xg9N',
        category: 'Elektronik',
        price: '₺400',
        rating: 5,
        seller: 'hasan iki',
        sellerInitials: 'Hİ',
        sellerColor: 'bg-accent/20 text-accent',
    },
    {
        name: 'ERKEK SUNNİ DERİ MONT',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBkpUwxVWOhtK8qSWvPfge16UPue6eLX3WQEA8sysWDnOH1nfRZsPeuZOmECztFEtmnA5L26EKdj-pr_eaPaNAIQ7nE-5PDLH2mVZxzzcXw3SXmwaaFMeVqlT-iTOcyOki5-R4BzDMlNHeISurZvGUGKk2Uwi1S8a8fwPY9UMp7D5VdlXOm7Kf6TvZhyyHgTitHCnSNcyJ0nHm6RN-8RyTb9vjHDkoOiDMagcO1J2IH9zmBwnKxD0QJ5GTfZus4nGEVmMQj_w3LmSTD',
        category: 'Giyim',
        price: '₺6.000',
        rating: 5,
        seller: 'hasan iki',
        sellerInitials: 'Hİ',
        sellerColor: 'bg-primary/20 text-primary',
    },
    {
        name: 'Muhteşem Bileklik',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBobzTERv8KxCARXVDt1An_ihLfLV0uRJlAha2lvazrXv5oT8uPxfEMn4fMqL_PcKHKHDW5rz5xKwwCG4W6aIfPGQaZQtbMeo8E2d9TayHtDVXIzvCOtr0jodSnzpyyPo4suoivQ9hvm1pcP5ozhA70aNJ21f6mZEw4chkJOc6eHRxYz7D9cMescpVEsdEbVOALburz8VsI8NleeKHrHuTbVFHx5TKiQd3p2378epuC19JbJoSJeKxfPEmtnFp_2nf7-CMm95g3A0hA',
        category: 'Hediye Kartı',
        price: '₺35.000',
        rating: 5,
        seller: 'mehmet ahmet',
        sellerInitials: 'MA',
        sellerColor: 'bg-warning/20 text-warning',
    },
    {
        name: 'Taze Kaşar Peyniri',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCPow804Bx8v_kBENsIfk8KpGA3p_J485Xwl2hvdAq182m-YZkaeW6pO80u8l-qUBfjws4l5q73PKUX90otampPfIiBWZgF8UtrK8m5-YwHEH8IviJVUFgbLz8t-6dt8nTSSyIuP9FVhGpcp-xsWqqFwj4QNkj8FtIMtw2gln72XsRmBhm1sqBWh1diLMPUxuTcYa5vws-rvlbdaeBC6Da7F04s8ZnU0wa1fzexN7n31N3BpD9jRbetb8_sRXsQwBjyLs8V3tVJuYif',
        category: 'Gıda',
        price: '₺250',
        rating: 5,
        seller: 'ayşe yılmaz',
        sellerInitials: 'AY',
        sellerColor: 'bg-success/20 text-success',
    },
];

const filters = ['Tümü', 'Elektronik', 'Giyim', 'Gıda', 'Hediye Kartı'];

export const Market = () => {
    const [active, setActive] = useState('Tümü');

    const filtered = active === 'Tümü'
        ? products
        : products.filter((p) => p.category === active);

    return (
        <section id="market" className="py-20 md:py-28 bg-background-dark relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />

            <div className="max-w-6xl mx-auto px-6">
                {/* Section header */}
                <div className="mb-10">
                    <span className="text-[12px] text-gray-500 font-body tracking-widest uppercase mb-3 block">
                        // Pazar
                    </span>
                    <h2 className="font-display text-2xl md:text-3xl font-bold text-white leading-tight mb-3">
                        Yemek kartıyla alışveriş
                    </h2>
                    <p className="text-sm text-gray-400 font-body max-w-md">
                        Bakiyeni kullanarak ihtiyacın olan ürünleri satınalabilirsin.
                    </p>
                </div>

                {/* Filter chips */}
                <div className="flex flex-wrap gap-2 mb-10">
                    {filters.map((f) => (
                        <button
                            key={f}
                            onClick={() => setActive(f)}
                            className={`text-[12px] font-body font-medium px-4 py-2 rounded-lg border transition-all duration-200 cursor-pointer ${
                                active === f
                                    ? 'bg-white text-background-dark border-white'
                                    : 'bg-transparent text-gray-400 border-white/[0.08] hover:border-white/[0.2] hover:text-white'
                            }`}
                        >
                            {f}
                        </button>
                    ))}
                </div>

                {/* Product grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {filtered.map((product) => (
                        <div
                            key={product.name}
                            className="group rounded-2xl border border-white/[0.06] bg-white/[0.02] overflow-hidden hover:border-white/[0.14] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_64px_rgba(0,0,0,0.4)]"
                        >
                            {/* Image */}
                            <div className="relative aspect-[3/2] bg-[#0a0a14] overflow-hidden">
                                <img
                                    alt={product.name}
                                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    src={product.image}
                                />
                                {/* Category tag */}
                                <div className="absolute top-3 left-3 text-[10px] font-body font-medium text-gray-300 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/[0.08]">
                                    {product.category}
                                </div>
                                {/* Rating */}
                                <div className="absolute top-3 right-3 flex items-center gap-1 text-[11px] font-body font-medium text-warning bg-black/60 backdrop-blur-md px-2 py-1 rounded-md border border-white/[0.08]">
                                    <span>★</span>
                                    <span>{product.rating}</span>
                                </div>
                            </div>

                            {/* Info */}
                            <div className="p-5">
                                <h3 className="text-sm font-semibold text-white font-body mb-4 line-clamp-2 leading-snug">
                                    {product.name}
                                </h3>
                                <div className="flex items-end justify-between">
                                    <div className="flex items-center gap-2.5">
                                        <div className={`w-7 h-7 rounded-lg ${product.sellerColor} flex items-center justify-center text-[10px] font-bold font-body`}>
                                            {product.sellerInitials}
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-[10px] text-gray-500 font-body uppercase tracking-wider">
                                                Satıcı
                                            </span>
                                            <span className="text-[12px] font-medium text-gray-300 font-body capitalize">
                                                {product.seller}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-[10px] text-gray-500 font-body uppercase tracking-wider block">
                                            Fiyat
                                        </span>
                                        <span className="text-base font-bold text-white font-display">
                                            {product.price}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};
