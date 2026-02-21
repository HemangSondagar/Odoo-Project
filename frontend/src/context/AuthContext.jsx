import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('fleetflow_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => setUser(data))
      .catch(() => {
        localStorage.removeItem('fleetflow_token');
        setToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, [token]);

  const login = (email, password) =>
    fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        localStorage.setItem('fleetflow_token', data.token);
        setToken(data.token);
        setUser(data.user);
        return data;
      });

  const register = (body) =>
    fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        return data;
      });

  const logout = () => {
    localStorage.removeItem('fleetflow_token');
    setToken(null);
    setUser(null);
  };

  const api = (path, options = {}) => {
    const headers = { ...options.headers, Authorization: token ? `Bearer ${token}` : '' };
    if (options.body && typeof options.body === 'string' && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }
    return fetch(path.startsWith('http') ? path : `/api${path}`, { ...options, headers }).then((res) => {
      if (!res.ok && res.status === 401) {
        localStorage.removeItem('fleetflow_token');
        setToken(null);
        setUser(null);
      }
      return res;
    });
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, api, isAuth: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
