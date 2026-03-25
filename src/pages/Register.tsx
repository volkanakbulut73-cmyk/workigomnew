import React, { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

const Register = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const navigate = useNavigate();
    const { user } = useAuth();

    const isConfirmed = !!(user?.email_confirmed_at || user?.confirmed_at);
    if (user && isConfirmed) {
        return <Navigate to="/app" replace />;
    }

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // 1. Create Auth User
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: fullName,
                    },
                    emailRedirectTo: `${window.location.origin}/login`
                }
            });

            console.log('Signup Attempt Result:', { 
                user: authData?.user?.id, 
                session: !!authData?.session, 
                error: authError 
            });

            if (authError) {
                console.error('Signup Error:', authError);
                alert('Kayıt Hatası: ' + authError.message);
                throw authError;
            }

            // 2. Handle Result
            const isConfirmed = !!(authData?.user?.email_confirmed_at || authData?.user?.confirmed_at);

            if (authData?.session && isConfirmed) {
                alert('Giriş başarılı, yönlendiriliyorsunuz...');
                navigate('/app');
            } else {
                alert('Kayıt İsteği Gönderildi! Lütfen e-postanızı kontrol edin.');
                setSuccessMessage('Kayıt başarılı! Lütfen e-posta adresinizi onaylayın. Onay maili kutunuza gönderildi.');
            }
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Kayıt sırasında bir hata oluştu.';
            setError(msg);
            console.error('Handle Register Exception:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                <div className="flex flex-col items-center">
                    <img src="/logo.png" alt="Workigom Logo" className="mt-6 w-20 h-20 rounded-2xl mb-2 object-cover shadow-md" />
                    <h2 className="text-center text-3xl font-extrabold text-primary-600">
                        Workigom
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        Yeni bir hesap oluşturun
                    </p>
                </div>
                <form className="mt-8 space-y-6" onSubmit={handleRegister}>
                    {error && (
                        <div className="bg-red-50 text-red-500 p-3 rounded-md text-sm text-center">
                            {error}
                        </div>
                    )}
                    {successMessage && (
                        <div className="bg-green-50 text-green-600 p-4 rounded-md text-sm text-center border border-green-100 flex flex-col gap-2">
                            <span className="font-bold">📩 E-posta Onayı Gerekli</span>
                            {successMessage}
                        </div>
                    )}
                    <div className="rounded-md shadow-sm -space-y-px flex flex-col gap-2">
                        <input
                            id="full-name"
                            name="fullName"
                            type="text"
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm"
                            placeholder="Ad Soyad"
                        />
                        <input
                            id="email-address"
                            name="email"
                            type="email"
                            autoComplete="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm"
                            placeholder="E-posta adresi"
                        />
                        <input
                            id="password"
                            name="password"
                            type="password"
                            autoComplete="new-password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm"
                            placeholder="Şifre"
                        />
                    </div>

                    <div>
                        <button
                            type="submit"
                            disabled={loading}
                            className={`group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white ${loading ? 'bg-primary-400' : 'bg-primary-600 hover:bg-primary-700'
                                } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors`}
                        >
                            {loading ? 'Kayıt olunuyor...' : 'Kayıt Ol'}
                        </button>
                    </div>

                    <div className="text-center text-sm">
                        <span className="text-gray-600">Zaten hesabınız var mı? </span>
                        <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">
                            Giriş Yap
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Register;
