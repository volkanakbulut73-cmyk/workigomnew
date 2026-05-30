
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PrivateRoute = () => {
    const { user, profile, isLoading, authError, refreshProfile } = useAuth();

    if (isLoading) {
        return (
            <div className="flex h-screen items-center justify-center bg-white/5 backdrop-blur-md border border-white/10">
                <div className="relative">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary-500"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="h-8 w-8 bg-primary-500/20 rounded-full animate-pulse"></div>
                    </div>
                </div>
            </div>
        );
    }

    if (authError && user) {
        return (
            <div className="flex h-screen items-center justify-center bg-white/5 backdrop-blur-md border border-white/10 p-4">
                <div className="max-w-md w-full bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8 border border-gray-700 text-center shadow-[0_0_25px_rgba(77,124,255,0.3)]">
                    <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-2xl">⚠️</span>
                    </div>
                    <h2 className="text-xl font-bold text-white mb-2">Profil Yüklenemedi</h2>
                    <p className="text-gray-400 mb-6">{authError}</p>
                    <div className="flex flex-col gap-3">
                        <button 
                            onClick={() => refreshProfile()}
                            className="w-full py-3 bg-primary-600 hover:bg-primary-500 text-white rounded-xl font-medium transition-colors"
                        >
                            Tekrar Dene
                        </button>
                        <button 
                            onClick={() => window.location.reload()}
                            className="w-full py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl font-medium transition-colors"
                        >
                            Sayfayı Yenile
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // 1. User is authenticated (user exists)
    // 2. Email is confirmed (must have email_confirmed_at or confirmed_at)
    // 3. Profile was successfully created in public.profiles
    const isConfirmed = !!(user?.email_confirmed_at || user?.confirmed_at);

    if (user && !isConfirmed) {
        console.warn('PrivateRoute: Email not confirmed, redirecting to login');
        return <Navigate to="/login" state={{ error: 'Lütfen e-posta adresinizi onaylayın.' }} replace />;
    }

    if (user && isConfirmed && !profile && !authError) {
        // If profile is missing but no error yet, it might still be loading in some edge cases
        // but isLoading is false, so something is wrong.
        console.warn('PrivateRoute: Profile missing, but no authError recorded. Redirecting.');
        return <Navigate to="/login" state={{ error: 'Profil yüklenemedi. Lütfen tekrar giriş yapın.' }} replace />;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};

export default PrivateRoute;
