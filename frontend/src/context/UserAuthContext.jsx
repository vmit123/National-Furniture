import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api } from '../services/api';

const USER_TOKEN_KEY = 'nfi_user_token';
const UserAuthContext = createContext(null);

export function UserAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');
  const pendingActionRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem(USER_TOKEN_KEY);
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .userMe(token)
      .then((res) => setUser(res.data?.user || null))
      .catch(() => {
        localStorage.removeItem(USER_TOKEN_KEY);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const openAuthModal = useCallback((mode = 'login', onSuccessAction = null) => {
    pendingActionRef.current = typeof onSuccessAction === 'function' ? onSuccessAction : null;
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    pendingActionRef.current = null;
  }, []);

  const completeAuth = useCallback((token, userData) => {
    localStorage.setItem(USER_TOKEN_KEY, token);
    setUser(userData);
    setAuthModalOpen(false);
    const pending = pendingActionRef.current;
    pendingActionRef.current = null;
    if (pending) {
      pending();
    }
  }, []);

  const login = useCallback(
    async (email, password) => {
      const res = await api.userLogin({ email, password });
      completeAuth(res.data.token, res.data.user);
      return res.data.user;
    },
    [completeAuth]
  );

  const register = useCallback(
    async (name, email, password) => {
      const res = await api.userRegister({ name, email, password });
      completeAuth(res.data.token, res.data.user);
      return res.data.user;
    },
    [completeAuth]
  );

  const loginWithGoogle = useCallback(
    async (credential) => {
      const res = await api.userGoogleAuth(credential);
      completeAuth(res.data.token, res.data.user);
      return res.data.user;
    },
    [completeAuth]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(USER_TOKEN_KEY);
    setUser(null);
  }, []);

  return (
    <UserAuthContext.Provider
      value={{
        user,
        loading,
        authModalOpen,
        authModalMode,
        setAuthModalMode,
        openAuthModal,
        closeAuthModal,
        login,
        register,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </UserAuthContext.Provider>
  );
}

export function useUserAuth() {
  const ctx = useContext(UserAuthContext);
  if (!ctx) throw new Error('useUserAuth must be used inside UserAuthProvider');
  return ctx;
}
