import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      // Get user info
      axios.get('http://127.0.0.1:8000/api/auth/me/')
        .then(response => {
          setUser(response.data);
        })
        .catch((error) => {
          console.log('Initial user fetch failed:', error.response?.status);
          // Try to refresh token
          const refreshToken = localStorage.getItem('refresh_token');
          if (refreshToken) {
            console.log('Attempting token refresh...');
            axios.post('http://127.0.0.1:8000/api/auth/refresh/', { refresh: refreshToken })
              .then(response => {
                console.log('Token refresh successful');
                const { access } = response.data;
                localStorage.setItem('access_token', access);
                axios.defaults.headers.common['Authorization'] = `Bearer ${access}`;
                return axios.get('http://127.0.0.1:8000/api/auth/me/');
              })
              .then(response => {
                console.log('User info fetched after refresh');
                setUser(response.data);
              })
              .catch((refreshError) => {
                console.log('Token refresh failed:', refreshError.response?.status);
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
                delete axios.defaults.headers.common['Authorization'];
              })
              .finally(() => {
                setLoading(false);
              });
          } else {
            console.log('No refresh token available');
            setLoading(false);
          }
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }

    // Add axios interceptor for automatic token refresh
    axios.interceptors.response.use(
      response => response,
      error => {
        console.log('API Error:', error.response?.status, error.response?.data);
        if (error.response?.status === 401 && !error.config._retry) {
          console.log('401 error detected, attempting token refresh...');
          const refreshToken = localStorage.getItem('refresh_token');
          if (refreshToken) {
            error.config._retry = true; // Prevent infinite loop
            return axios.post('http://127.0.0.1:8000/api/auth/refresh/', { refresh: refreshToken })
              .then(response => {
                console.log('Token refresh successful in interceptor');
                const { access } = response.data;
                localStorage.setItem('access_token', access);
                axios.defaults.headers.common['Authorization'] = `Bearer ${access}`;
                // Retry the original request
                error.config.headers.Authorization = `Bearer ${access}`;
                return axios(error.config);
              })
              .catch((refreshError) => {
                console.log('Token refresh failed in interceptor:', refreshError.response?.status);
                // Refresh failed, logout
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
                delete axios.defaults.headers.common['Authorization'];
                window.location.href = '/login';
                return Promise.reject(refreshError);
              });
          } else {
            console.log('No refresh token in interceptor');
            window.location.href = '/login';
          }
        }
        return Promise.reject(error);
      }
    );
  }, []);

  const login = async (username, password, expectedRole, expectedBatchId) => {
    try {
      const response = await axios.post('http://127.0.0.1:8000/api/auth/login/', {
        username,
        password
      });
      const { access, refresh, user } = response.data;

      // Verify role and batch_id match expectations
      if (user.role !== expectedRole || user.batch_id !== expectedBatchId) {
        return { success: false, error: 'Invalid credentials for selected role' };
      }

      localStorage.setItem('access_token', access);
      localStorage.setItem('refresh_token', refresh);
      axios.defaults.headers.common['Authorization'] = `Bearer ${access}`;
      setUser(user);
      return { success: true };
    } catch (error) {
      console.log('Login error:', error.response?.data);
      return { success: false, error: error.response?.data?.detail || 'Login failed' };
    }
  };

  const signup = async (formData) => {
    try {
      await axios.post('http://127.0.0.1:8000/api/auth/signup/', formData);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.error || 'Signup failed' };
    }
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
