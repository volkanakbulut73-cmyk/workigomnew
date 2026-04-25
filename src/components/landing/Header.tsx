import { useNavigate } from 'react-router-dom';

export const Header = () => {
    const navigate = useNavigate();

    return (
        <header className="fixed top-0 w-full z-50 glass-panel border-b border-accent/20">
            <div className="container mx-auto px-4 h-20 flex items-center justify-between">
                <div className="flex items-center gap-2 cursor-pointer transition-opacity hover:opacity-80" onClick={() => navigate('/')}>
                    <img src="/anasayfa-logo.png" alt="Workigom" className="h-12 md:h-16 w-auto object-contain drop-shadow-lg" />
                </div>
                <button
                    onClick={() => navigate('/login')}
                    className="bg-primary/20 border border-primary text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide hover:bg-primary transition-colors cursor-pointer"
                >
                    Giriş
                </button>
            </div>
        </header>
    );
};
