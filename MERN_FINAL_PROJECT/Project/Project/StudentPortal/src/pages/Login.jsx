import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  // Auto-navigate when user state is updated after login
  useEffect(() => {
    if (!authLoading && user && !loading) {
      // Only navigate if we're still on the login page
      if (window.location.pathname === '/login') {
      const searchParams = new URLSearchParams(window.location.search);
        const userRole = (user.role || '').toLowerCase().trim();
        const isAdmin = userRole === 'admin';
        const returnTo = searchParams.get('returnTo') || (isAdmin ? '/admin/dashboard' : '/home');
        
        console.log('Login useEffect - User state updated, navigating to:', returnTo, 'Role:', user.role, 'IsAdmin:', isAdmin);
        
        // Small delay to ensure everything is ready
        setTimeout(() => {
          navigate(returnTo, { replace: true });
        }, 100);
      }
    }
  }, [user, authLoading, loading, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
    const result = await login(email, password);
    
    if (result.success) {
        setLoading(false);
        // Wait for state to update, then navigate
      const searchParams = new URLSearchParams(window.location.search);
        const userRole = (result.role || '').toLowerCase().trim();
        const isAdmin = userRole === 'admin';
        const returnTo = searchParams.get('returnTo') || (isAdmin ? '/admin/dashboard' : '/home');
        
        console.log('=== LOGIN SUCCESS ===');
        console.log('Result role:', result.role);
        console.log('Normalized role:', userRole);
        console.log('Is admin?', isAdmin);
        console.log('Navigating to:', returnTo);
        console.log('Full result:', result);
        console.log('User data:', result.user);
        
        // Use a longer timeout to ensure state is updated
        setTimeout(() => {
          console.log('Executing navigation to:', returnTo);
          navigate(returnTo, { replace: true });
        }, 500);
    } else {
      setError(result.error || 'Login failed');
        setLoading(false);
    }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="login-container">
        <div className="login-box">
          <div className="loading">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="login-container">
      <div className="login-box">
        <h1>Student Portal</h1>
        <h2>Login</h2>
        <div className="info-box">
          <p><strong>New Student?</strong></p>
          <p>If you registered for a course, your default password is: <strong>SUNBEAM</strong></p>
          <p className="info-note">You can change your password after logging in.</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Enter your email"
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter your password"
            />
          </div>
          {error && <div className="error-message">{error}</div>}
          <button type="submit" disabled={loading} className="login-button">
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;

