import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('caseflow_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('caseflow_token')));

  useEffect(() => {
    if (!localStorage.getItem('caseflow_token')) {
      setLoading(false);
      return;
    }
    api.get('/auth/me')
      .then(({ data }) => setUser(data.data.user))
      .catch(() => logout())
      .finally(() => setLoading(false));
  }, []);

  function logout() {
    localStorage.removeItem('caseflow_token');
    localStorage.removeItem('caseflow_user');
    setUser(null);
  }

  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('caseflow_token', data.data.token);
    localStorage.setItem('caseflow_user', JSON.stringify(data.data.user));
    setUser(data.data.user);
  }

  async function register(name, email, password, role) {
    const { data } = await api.post('/auth/register', { name, email, password, role });
    localStorage.setItem('caseflow_token', data.data.token);
    localStorage.setItem('caseflow_user', JSON.stringify(data.data.user));
    setUser(data.data.user);
  }

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
