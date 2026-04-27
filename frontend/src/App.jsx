import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Settings as SettingsIcon, AlertTriangle } from 'react-feather';

import api from './services/api';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import PublicLayout from './components/PublicLayout';
import Chatbot from './components/Chatbot';
import ErrorBoundary from './components/ErrorBoundary';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import UsersManagement from './pages/UsersManagement';
import SubscriptionsManagement from './pages/SubscriptionsManagement';
import ApiKeys from './pages/ApiKeys';
import Logs from './pages/Logs';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import ApiDocumentation from './pages/ApiDocumentation';
import SupportHelp from './pages/SupportHelp';
import AccountSettings from './pages/AccountSettings';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import CustomerServicePage from './pages/CustomerServicePage';
import Notifications from './pages/Notifications';
import VerifyOTP from './pages/VerifyOTP';
import OpenApiSpec from './pages/OpenApiSpec';
import QuickStart from './pages/QuickStart';
import EndpointTester from './pages/EndpointTester';
import PrivateRoute from './components/PrivateRoute';
import StatusPage from './pages/StatusPage';
import SecurityPage from './pages/SecurityPage';
import CommunityPage from './pages/CommunityPage';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import CookiePolicy from './pages/CookiePolicy';
import SLA from './pages/SLA';

function ScrollToTop() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location.pathname]);
  return null;
}

const MaintenanceGuard = ({ children, isMaintenance, isAdmin, isPublic = false }) => {
  const location = useLocation();
  if (!isMaintenance) return children;
  if (isAdmin) return children;
  if (isPublic) return children;
  const allowedPaths = ['/', '/home', '/about', '/login', '/register', '/verify-otp'];
  if (allowedPaths.includes(location.pathname)) return children;
  return <Navigate to="/" replace />;
};

function App() {
  const [isMaintenance, setIsMaintenance] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const { data } = await api.get('/system/status', { timeout: 5000 });
        setIsMaintenance(data?.maintenanceMode || false);
        const userStr = localStorage.getItem('user');
        if (userStr) {
          try {
            const user = JSON.parse(userStr);
            setIsAdmin(user?.role === 'admin');
          } catch (e) {
            console.warn("Invalid user data in local storage.");
          }
        }
      } catch (err) {
        if (err.isNetworkError || err.code === 'ECONNABORTED') {
          console.warn('⚠️ Backend unreachable. Continuing with local UI.');
        } else {
          console.error('Status check failed:', err.message);
        }
      }
    };
    checkStatus();
    const interval = setInterval(checkStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ScrollToTop />
        <AuthProvider>
          {isMaintenance && (
            <div className="maintenance-banner animate-slide-down">
              <div className="flex items-center justify-center gap-3">
                <AlertTriangle size={18} className="animate-pulse" />
                <span>
                  <strong>System Maintenance:</strong> We are currently optimizing the gateway. 
                  {isAdmin ? " (Admin Bypass Active)" : " Access is temporarily restricted."}
                </span>
              </div>
            </div>
          )}

          <div className={`${isMaintenance && !isAdmin ? 'maintenance-blur' : ''}`}>
            <Chatbot />
            <Routes>
              {/* ── Public Layout Routes ── */}
              <Route element={<PublicLayout />}>
                <Route path="/login"      element={<Login />} />
                <Route path="/register"   element={<Register />} />
                <Route path="/verify-otp" element={<VerifyOTP />} />
                <Route path="/"           element={<HomePage />} />
                <Route path="/home"       element={<HomePage />} />
                <Route path="/about"      element={<AboutPage />} />
                <Route path="/status"     element={<StatusPage />} />
                <Route path="/security"   element={<SecurityPage />} />
                <Route path="/community"  element={<CommunityPage />} />
                <Route path="/customer-service" element={<CustomerServicePage />} />
                <Route path="/privacy-policy"   element={<PrivacyPolicy />} />
                <Route path="/terms-of-service" element={<TermsOfService />} />
                <Route path="/cookie-policy"    element={<CookiePolicy />} />
                <Route path="/sla"              element={<SLA />} />
              </Route>

              {/* ── Internal Sidebar Layout Routes ── */}
              <Route element={<MaintenanceGuard isMaintenance={isMaintenance} isAdmin={isAdmin}><PrivateRoute><Layout /></PrivateRoute></MaintenanceGuard>}>
                {/* User Dashboard & Redirects */}
                <Route path="/dashboard"      element={<Navigate to="/user-dashboard" replace />} />
                <Route path="/user-dashboard" element={<UserDashboard />} />
                
                {/* Core User Pages */}
                <Route path="/api-keys"       element={<ApiKeys />} />
                <Route path="/account-settings" element={<AccountSettings />} />
                <Route path="/notifications"  element={<Notifications />} />
                
                {/* Documentation & Tools */}
                <Route path="/api-docs"       element={<ApiDocumentation />} />
                <Route path="/support"        element={<SupportHelp />} />
                <Route path="/openapi"        element={<OpenApiSpec />} />
                <Route path="/quick-start"    element={<QuickStart />} />
                <Route path="/endpoint-tester" element={<EndpointTester />} />
                
                {/* Admin Only Pages */}
                <Route path="/admin-dashboard"      element={<PrivateRoute adminOnly><AdminDashboard /></PrivateRoute>} />
                <Route path="/admin/users"          element={<PrivateRoute adminOnly><UsersManagement /></PrivateRoute>} />
                <Route path="/admin/subscriptions"  element={<PrivateRoute adminOnly><SubscriptionsManagement /></PrivateRoute>} />
                <Route path="/admin/broadcast"      element={<PrivateRoute adminOnly><Navigate to="/notifications" replace /></PrivateRoute>} />
                <Route path="/admin/options"        element={<PrivateRoute adminOnly><Navigate to="/settings" replace /></PrivateRoute>} />
                <Route path="/logs"                 element={<PrivateRoute adminOnly><Logs /></PrivateRoute>} />
                <Route path="/analytics"            element={<PrivateRoute adminOnly><Analytics /></PrivateRoute>} />
                <Route path="/settings"             element={<PrivateRoute adminOnly><Settings /></PrivateRoute>} />
              </Route>

              {/* Catch-all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;