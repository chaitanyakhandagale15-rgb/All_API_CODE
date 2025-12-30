import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  const userRole = user?.role ? String(user.role).toLowerCase().trim() : null;
  const isAdmin = userRole === 'admin';

  console.log('AdminProtectedRoute:', { 
    user: user?.email, 
    loading, 
    role: user?.role,
    normalizedRole: userRole,
    isAdmin 
  });

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '18px'
      }}>
        <div>Loading...</div>
      </div>
    );
  }

  if (!user) {
    console.log('No user, redirecting to login');
    return <Navigate to={`/login?returnTo=${location.pathname}`} replace />;
  }

  if (!isAdmin) {
    console.log('User is not admin, redirecting to home. Role:', user.role, 'Normalized:', userRole);
    return <Navigate to="/home" replace />;
  }

  console.log('Admin access granted');
  return <>{children}</>;
};

export default AdminProtectedRoute;

