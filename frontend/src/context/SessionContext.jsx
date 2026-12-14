import { createContext, useContext, useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { login, logout, readSession } from '../services/session';
import api from '../services/apiClient';

const Session = createContext({ admin: false });
export const useSession = () => useContext(Session);

export function SessionProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    readSession().then(value => { if (active) setAdmin(value); })
      .catch(() => { if (active) setAdmin(false); });
    const interceptor = api.interceptors.response.use(undefined, failure => {
      if ([401, 403].includes(failure.response?.status) && failure.config?.url !== '/login') {
        setAdmin(false);
        setError('Vuelve a iniciar sesión para gestionar el catálogo.');
      }
      return Promise.reject(failure);
    });
    return () => {
      active = false;
      api.interceptors.response.eject(interceptor);
    };
  }, []);

  async function signIn(username, password) {
    setError('');
    const allowed = await login(username, password);
    if (!allowed) throw new Error('Acceso denegado');
    setAdmin(true);
  }

  async function signOut() {
    try {
      await logout();
      setAdmin(false);
      setError('');
    } catch {
      setError('No pudimos confirmar el cierre. Revisa la conexión e inténtalo otra vez.');
    }
  }

  return <Session.Provider value={{ admin, signIn, signOut, error }}>{children}</Session.Provider>;
}

export function RequireAdmin() {
  const { admin } = useSession();
  const { pathname } = useLocation();
  if (admin === null) return <p>Comprobando sesión…</p>;
  return admin ? <Outlet /> : <Navigate to="/login" replace state={{ from: pathname }} />;
}
