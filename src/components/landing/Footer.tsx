import { useNavigate } from 'react-router-dom';

export const Footer = () => {
    const navigate = useNavigate();

    return (
        <footer className="bg-background-dark pt-16 pb-8 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />

            <div className="max-w-6xl mx-auto px-6">
                {/* Top row: logo + links + socials */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mb-12">
                    {/* Brand */}
                    <div
                        className="flex items-center gap-2.5 cursor-pointer group"
                        onClick={() => navigate('/')}
                    >
                        <img
                            src="/anasayfa-logo.png"
                            alt="Workigom"
                            className="h-8 w-auto object-contain opacity-70 group-hover:opacity-100 transition-opacity duration-200"
                        />
                    </div>

                    {/* Links */}
                    <nav className="flex flex-wrap items-center gap-6">
                        {[
                            { label: 'Hakkımızda', path: '#' },
                            { label: 'Gizlilik', path: '/gizlilik' },
                            { label: 'Kullanım Koşulları', path: '#' },
                            { label: 'İletişim', path: '#' }
                        ].map((link) => (
                            <a
                                key={link.label}
                                href={link.path !== '#' ? link.path : undefined}
                                onClick={(e) => {
                                    if (link.path !== '#') {
                                        e.preventDefault();
                                        navigate(link.path);
                                    }
                                }}
                                className="text-[13px] text-gray-500 hover:text-gray-300 font-body transition-colors duration-200 cursor-pointer"
                            >
                                {link.label}
                            </a>
                        ))}
                    </nav>

                    {/* Social icons */}
                    <div className="flex items-center gap-3">
                        <a
                            href="#"
                            className="w-9 h-9 rounded-lg border border-white/[0.06] bg-white/[0.02] flex items-center justify-center hover:border-white/[0.14] hover:bg-white/[0.05] transition-all duration-200"
                        >
                            <span className="material-icons text-gray-500 text-[16px]">share</span>
                        </a>
                        <a
                            href="#"
                            className="w-9 h-9 rounded-lg border border-white/[0.06] bg-white/[0.02] flex items-center justify-center hover:border-white/[0.14] hover:bg-white/[0.05] transition-all duration-200"
                        >
                            <span className="material-icons text-gray-500 text-[16px]">chat</span>
                        </a>
                        <a
                            href="#"
                            className="w-9 h-9 rounded-lg border border-white/[0.06] bg-white/[0.02] flex items-center justify-center hover:border-white/[0.14] hover:bg-white/[0.05] transition-all duration-200"
                        >
                            <span className="material-icons text-gray-500 text-[16px]">mail</span>
                        </a>
                    </div>
                </div>

                {/* Bottom: copyright + sentinel */}
                <div className="border-t border-white/[0.04] pt-6 flex items-center justify-between">
                    <p className="text-[12px] text-gray-600 font-body">
                        © 2026 Workigom. Tüm hakları saklıdır.
                    </p>

                    {/* Hidden admin entry — sentinel override */}
                    <button
                        onClick={() => navigate('/app/admin')}
                        className="opacity-0 hover:opacity-[0.08] transition-opacity duration-300 cursor-default text-[10px] text-gray-700 font-body select-none"
                    >
                        naw
                    </button>
                </div>
            </div>
        </footer>
    );
};
