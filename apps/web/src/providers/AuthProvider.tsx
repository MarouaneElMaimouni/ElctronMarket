import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { storage } from '@electron-marketplace/utils';
import type { UserProfile, LoginInput, RegisterInput, AuthTokens } from '@electron-marketplace/types';

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: UserProfile) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const stored = storage.get('user');
    return stored ? (JSON.parse(stored) as UserProfile) : null;
  });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const login = useCallback(async (input: LoginInput) => {
    setIsLoading(true);
    try {
      const { data } = await api.post<{ success: boolean; data: AuthTokens }>('/auth/login', input);
      const { accessToken, refreshToken, user: userData } = data.data;
      storage.set('accessToken', accessToken);
      storage.set('refreshToken', refreshToken);
      storage.set('user', JSON.stringify(userData));
      setUser(userData);
      navigate('/');
    } catch (err) {
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [navigate]);

  const register = useCallback(async (input: RegisterInput) => {
    setIsLoading(true);
    try {
      const { data } = await api.post<{ success: boolean; data: any }>('/auth/register', input);
      const { accessToken, refreshToken, user: userData } = data.data;
      storage.set('accessToken', accessToken);
      storage.set('refreshToken', refreshToken);
      storage.set('user', JSON.stringify(userData));
      setUser(userData);
      navigate('/verify-email');
    } catch (err) {
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [navigate]);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    } finally {
      storage.clear();
      setUser(null);
      navigate('/login');
    }
  }, [navigate]);

  const updateUser = useCallback((updated: UserProfile) => {
    storage.set('user', JSON.stringify(updated));
    setUser(updated);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used within AuthProvider');
  return ctx;
}
