import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

const decodeToken = (token) => {
  try {
    const decoded = jwtDecode(token);
    return decoded.role || null;
  } catch (error) {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const email = localStorage.getItem('email');
    if (token && email) {
      const decodedRole = decodeToken(token);
      // Normalize role to lowercase
      const role = decodedRole ? decodedRole.toLowerCase() : null;
      console.log('AuthContext init - Token decoded role:', decodedRole, 'Normalized:', role);
      setUser({ email, token, role });
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await authAPI.login(email, password);
      
      if (response.data.status === 'success') {
        const { email: userEmail, token, role: userRole } = response.data.data;
        // Decode token to get role if not in response
        const decodedRole = decodeToken(token);
        // Normalize role to lowercase for consistency
        const role = (userRole || decodedRole || 'student').toLowerCase();
        
        console.log('Login response:', { 
          userEmail, 
          userRole, 
          decodedRole, 
          finalRole: role,
          responseData: response.data.data 
        });
        
        // Store in localStorage first
        localStorage.setItem('token', token);
        localStorage.setItem('email', userEmail);
        
        // Then update state - this triggers re-renders
        const userData = { email: userEmail, token, role };
        setUser(userData);
        
        console.log('User state set:', userData);
        
        // Return success with role for immediate use (lowercase)
        return { success: true, role, user: userData };
      } else {
        // Handle error response format: { status: "error", data: "error message" }
        const errorMessage = response.data.data || response.data.error || 'Login failed';
        return { success: false, error: errorMessage };
      }
    } catch (error) {
      // Handle network errors or other exceptions
      const errorMessage = error.response?.data?.data || 
                          error.response?.data?.error || 
                          error.message || 
                          'Network error';
      return { 
        success: false, 
        error: errorMessage
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('email');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

