import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PrivateRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();
  
  console.log('🔒 PrivateRoute: Checking access', { 
    user: !!user, 
    loading,
    role: user?.role,
    userEmail: user?.email,
    adminOnly
  });

  // Show loading while we fetch user data
  if (loading) {
    console.log('⏳ PrivateRoute: Loading user data...');
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-light-50 to-light-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }
  
  // User data loaded successfully
  if (user) {
    if (adminOnly && user.role !== 'admin') {
      console.log('❌ PrivateRoute: Admin access required, redirecting to user dashboard');
      // Unauthorized for admin routes - bounce to their dashboard
      return <Navigate to="/user-dashboard" replace />;
    }
    
    console.log('✅ PrivateRoute: User authenticated, granting access');
    return children;
  }
  
  // No user data and loading finished - redirect to login
  console.log('❌ PrivateRoute: No user found, redirecting to login');
  return <Navigate to="/login" replace />;
};

export default PrivateRoute;