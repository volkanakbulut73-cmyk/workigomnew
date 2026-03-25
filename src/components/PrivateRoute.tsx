
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PrivateRoute = () => {
    const { user, profile, isLoading } = useAuth();

    if (isLoading) {
        return (
            <div className="flex h-screen items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    // 1. User is authenticated (user exists)
    // 2. Email is confirmed (if the provider returns confirmed_at)
    // 3. Profile was successfully created in public.profiles
    const isConfirmed = user?.email_confirmed_at || user?.confirmed_at || user?.last_sign_in_at; // Added last_sign_in_at as a fallback or check
    const canAccess = user && isConfirmed && profile;

    console.log('PrivateRoute Check:', {
        userId: user?.id,
        isConfirmed: !!isConfirmed,
        hasProfile: !!profile,
        canAccess: !!canAccess,
        email_confirmed_at: user?.email_confirmed_at,
        confirmed_at: user?.confirmed_at
    });

    if (user && !isConfirmed) {
        console.warn('PrivateRoute: Email not confirmed, redirecting to login');
        return <Navigate to="/login" state={{ error: 'Lütfen e-posta adresinizi onaylayın.' }} replace />;
    }

    if (user && isConfirmed && !profile) {
        console.warn('PrivateRoute: Profile missing, redirecting to login');
        return <Navigate to="/login" state={{ error: 'Profil yüklenemedi. Lütfen sayfayı yenileyin veya tekrar giriş yapın.' }} replace />;
    }

    if (!canAccess) {
        console.warn('PrivateRoute: Not authenticated, redirecting to login');
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};

export default PrivateRoute;
