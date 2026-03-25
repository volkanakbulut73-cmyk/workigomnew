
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

    // Allow access only if:
    // 1. User is authenticated (user exists)
    // 2. Email is confirmed (if the provider returns confirmed_at)
    // 3. Profile was successfully created in public.profiles
    const isConfirmed = user?.email_confirmed_at || user?.confirmed_at;
    const canAccess = user && isConfirmed && profile;

    if (user && !isConfirmed) {
        return <Navigate to="/login" state={{ error: 'Lütfen e-posta adresinizi onaylayın.' }} replace />;
    }

    if (user && isConfirmed && !profile) {
        // Only allow if we are still loading profile, but if loading is done and no profile...
        return <Navigate to="/login" state={{ error: 'Profil bulunamadı. Lütfen tekrar kayıt olun.' }} replace />;
    }

    return canAccess ? <Outlet /> : <Navigate to="/login" replace />;
};

export default PrivateRoute;
