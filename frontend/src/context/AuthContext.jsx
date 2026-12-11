import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { TOKEN_STORAGE_KEY } from '../services/api';
import {
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../services/authService';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() =>
    localStorage.getItem(TOKEN_STORAGE_KEY)
  );
  const [isLoading, setIsLoading] = useState(() =>
    Boolean(localStorage.getItem(TOKEN_STORAGE_KEY))
  );

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  // Rehydrate logged-in student from stored JWT on app boot
  useEffect(() => {
    let active = true;

    const verifyStoredSession = async () => {
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const currentUser = await fetchCurrentUser();
        if (active) {
          setUser(currentUser);
        }
      } catch {
        if (active) {
          clearSession();
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    verifyStoredSession();

    return () => {
      active = false;
    };
  }, [token, clearSession]);

  // Listen for global 401 unauthorized events from Axios interceptor
  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
    };

    window.addEventListener('studyflow:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('studyflow:unauthorized', handleUnauthorized);
    };
  }, [clearSession]);

  const saveSession = useCallback((authData) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, authData.token);
    setToken(authData.token);
    setUser(authData.user);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const authData = await loginUser(credentials);
      saveSession(authData);
      toast.success(`Welcome back, ${authData.user.name}!`);
      return authData;
    },
    [saveSession]
  );

  const register = useCallback(
    async (details) => {
      const authData = await registerUser(details);
      saveSession(authData);
      toast.success('Account created! Welcome to StudyFlow.');
      return authData;
    },
    [saveSession]
  );

  const logout = useCallback(async () => {
    try {
      if (token) {
        await logoutUser();
      }
    } catch {
      // Ignore network errors during client-side session clear
    } finally {
      clearSession();
      toast.success('Logged out successfully');
    }
  }, [token, clearSession]);

  const updateUser = useCallback((nextUser) => {
    setUser(nextUser);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated: Boolean(user && token),
      login,
      register,
      logout,
      updateUser,
    }),
    [user, token, isLoading, login, register, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
