import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

export const Header = () => {
    const navigate = useNavigate();
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 32);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const scrollTo = (id: string) => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <header
            className={`fixed top-0 w-full z-50 transition-all duration-500 ${
                scrolled
                    ? 'bg-background-dark/80 backdrop-blur-xl border-b border-white/[0.06] shadow-[0_1px_40px_rgba(0,0,0,0.5)]'
                    : 'bg-transparent border-b border-transparent'
            }`}
        >
            <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
                {/* Logo */}
                <div
                    className="flex items-center gap-2 cursor-pointer group"
                    onClick={() => navigate('/')}
                >
                    <img
                        src="/anasayfa-logo.png"
                        alt="Workigom"
                        className="h-9 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                </div>

                {/* Nav Links */}
                <nav className="hidden md:flex items-center gap-8">
                    {[
                        { label: 'Nasıl Çalışır', id: 'nasil-calisir' },
                        { label: 'Özellikler', id: 'ozellikler' },
                        { label: 'Workigom Market', id: 'market' },
                    ].map((link) => (
                        <button
                            key={link.id}
                            onClick={() => scrollTo(link.id)}
                            className="text-[13px] text-gray-400 hover:text-white font-body tracking-wide transition-colors duration-200 cursor-pointer relative after:absolute after:bottom-[-2px] after:left-0 after:w-0 after:h-px after:bg-accent after:transition-all after:duration-300 hover:after:w-full"
                        >
                            {link.label}
                        </button>
                    ))}
                </nav>

                {/* Login */}
                <button
                    onClick={() => navigate('/login')}
                    className="text-[13px] font-medium text-white bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] hover:border-white/[0.2] px-5 py-2 rounded-lg transition-all duration-200 cursor-pointer"
                >
                    Giriş
                </button>
            </div>
        </header>
    );
};
