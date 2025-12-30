import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Layout from './Layout';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to={`/login?returnTo=${location.pathname}`} replace />;
  }

  return (
    <Layout>
      {children}
    </Layout>
  );
};

export default ProtectedRoute;

