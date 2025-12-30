import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Home from './pages/Home';
import MyCourses from './pages/MyCourses';
import VideoDetail from './pages/VideoDetail';
import About from './pages/About';
import Dashboard from './pages/admin/Dashboard';
import Courses from './pages/admin/Courses';
import Videos from './pages/admin/Videos';
import Students from './pages/admin/Students';
import Layout from './components/Layout';
import AdminLayout from './components/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';
import AdminProtectedRoute from './components/AdminProtectedRoute';
import './App.css';

function AppRoutes() {
  const { user, loading } = useAuth();
  const userRole = user?.role?.toLowerCase();
  const isAdmin = userRole === 'admin';

  console.log('AppRoutes rendering:', { user, loading, userRole, isAdmin });

  // Show loading while checking authentication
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

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/home"
        element={
          <Layout>
            <div style={{ background: '#f5f7fa', minHeight: '100vh' }}>
            <Home />
            </div>
          </Layout>
        }
      />
      <Route
        path="/my-courses"
        element={
          <ProtectedRoute>
            <MyCourses />
          </ProtectedRoute>
        }
      />
      <Route
        path="/video/:videoId"
        element={
          <ProtectedRoute>
            <VideoDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/about"
        element={
          <Layout>
            <About />
          </Layout>
        }
      />
      {/* Admin Routes */}
      <Route
        path="/admin/dashboard"
        element={
          <AdminProtectedRoute>
            <AdminLayout>
            <Dashboard />
            </AdminLayout>
          </AdminProtectedRoute>
        }
      />
      <Route
        path="/admin/courses"
        element={
          <AdminProtectedRoute>
            <AdminLayout>
            <Courses />
            </AdminLayout>
          </AdminProtectedRoute>
        }
      />
      <Route
        path="/admin/videos"
        element={
          <AdminProtectedRoute>
            <AdminLayout>
            <Videos />
            </AdminLayout>
          </AdminProtectedRoute>
        }
      />
      <Route
        path="/admin/students"
        element={
          <AdminProtectedRoute>
            <AdminLayout>
            <Students />
            </AdminLayout>
          </AdminProtectedRoute>
        }
      />
      <Route 
        path="/" 
        element={<Navigate to={isAdmin ? "/admin/dashboard" : "/home"} replace />} 
      />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
