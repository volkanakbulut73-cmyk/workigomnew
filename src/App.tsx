import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Layout from './components/Layout';
import PrivateRoute from './components/PrivateRoute';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import PrivacyPolicy from './pages/PrivacyPolicy';
import Home from './pages/Home';
import Talepler from './pages/Talepler';
import TaleplerCreate from './pages/talepler/TaleplerCreate';
import Tracker from './pages/talepler/Tracker';
import Profile from './pages/Profile';
import Market from './pages/Market';

import SwapDetail from './pages/swap/SwapDetail';
import SwapCreate from './pages/swap/SwapCreate';
import MessagesPage from './pages/Messages';
import NotificationsPage from './pages/Notifications';
import Muhabbet from './pages/Muhabbet';

import AdminLayout from './layouts/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminUserDetail from './pages/admin/AdminUserDetail';
import AdminRequests from './pages/admin/AdminRequests';
import AdminMarket from './pages/admin/AdminMarket';
import AdminFinance from './pages/admin/AdminFinance';
import AdminMessages from './pages/admin/AdminMessages';
import AdminLogout from './pages/admin/AdminLogout';

const AppContent = () => {
  const { user, profile, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900 via-[#070B1F] to-black text-slate-500 gap-4">
        <div className="w-10 h-10 border-4 border-[#39ff14]/20 border-t-[#39ff14] rounded-full animate-spin"></div>
        <span className="text-xs uppercase font-bold tracking-widest text-[#39ff14]/80">Sistem Yükleniyor...</span>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Landing />} />
      <Route path="/gizlilik" element={<PrivacyPolicy />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* User App Routes */}
      <Route path="/app" element={<PrivateRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="talepler">
            <Route index element={<Talepler />} />
            <Route path="create" element={<TaleplerCreate />} />
          </Route>
          <Route path="profile" element={<Profile />} />

          <Route path="market">
            <Route index element={<Market />} />
            <Route path="create" element={<SwapCreate />} />
            <Route path=":id" element={<SwapDetail />} />
          </Route>

          <Route path="messages">
            <Route index element={<MessagesPage />} />
            <Route path=":thread_id" element={<MessagesPage />} />
          </Route>

          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="muhabbet" element={<Muhabbet />} />
        </Route>

        {/* Tracker can be used by logged in users */}
        <Route path="tracker/:id" element={<Tracker />} />
      </Route>

      {/* Isolated Admin Routes */}
      <Route 
        path="/admin" 
        element={
          user && profile?.role === 'admin' 
            ? <AdminLayout /> 
            : <Navigate to={user ? "/app" : "/login"} replace />
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="users/:userId" element={<AdminUserDetail />} />
        <Route path="requests" element={<AdminRequests />} />
        <Route path="market" element={<AdminMarket />} />
        <Route path="finance" element={<AdminFinance />} />
        <Route path="messages" element={<AdminMessages />} />
      </Route>
      <Route path="/admin/logout" element={<AdminLogout />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;
