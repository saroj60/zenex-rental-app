import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('ncr_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      const activeToken = localStorage.getItem('ncr_token') || sessionStorage.getItem('ncr_token');

      if (activeToken) {
        try {
          const res = await api.get('/auth/me');
          setUser(res.data.user);
        } catch (err) {
          console.error('Failed to load user:', err);
          logout();
        }
      }
      setLoading(false);
    };

    fetchUser();
  }, [token]);

  const login = async (identifierOrEmail, password, rememberMe = true) => {
    const payload = identifierOrEmail.includes('@')
      ? { email: identifierOrEmail.trim(), password }
      : { identifier: identifierOrEmail.trim(), password };

    const res = await api.post('/auth/login', payload);
    if (!res.data?.token || !res.data?.user) {
      throw new Error('Backend API is not connected on this host. Ensure the Node.js server is running.');
    }
    if (rememberMe) {
      localStorage.setItem('ncr_token', res.data.token);
    } else {
      sessionStorage.setItem('ncr_token', res.data.token);
      localStorage.removeItem('ncr_token');
    }
    localStorage.removeItem('ncr_logged_out');
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const register = async (userData) => {
    const res = await api.post('/auth/register', userData);
    localStorage.setItem('ncr_token', res.data.token);
    localStorage.removeItem('ncr_logged_out');
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem('ncr_token');
    sessionStorage.removeItem('ncr_token');
    localStorage.setItem('ncr_logged_out', 'true');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin' || user?.role === 'staff',
        login,
        register,
        logout,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
