import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import client from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem('rvm_user_token')) { setLoading(false); return; }
    client.get('/auth/me')
      .then(({ data }) => setUser(data.user))
      .catch(() => { localStorage.removeItem('rvm_user_token'); setUser(null); })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await client.post('/auth/login', { email: email.trim().toLowerCase(), password });
    if (data.user?.role !== 'user') throw new Error('Gunakan akun pengguna. Akun Admin masuk melalui RVM Monitor.');
    localStorage.setItem('rvm_user_token', data.token);
    setUser(data.user);
    return data;
  }, []);

  const register = useCallback(async (form) => {
    const { data } = await client.post('/auth/register', form);
    localStorage.setItem('rvm_user_token', data.token);
    setUser(data.user);
    return data;
  }, []);

  const logout = useCallback(async () => {
    try { await client.post('/auth/logout'); } catch { /* token tetap dihapus lokal */ }
    localStorage.removeItem('rvm_user_token');
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth harus digunakan di dalam AuthProvider');
  return value;
}
