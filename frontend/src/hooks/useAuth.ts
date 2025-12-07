import { useState, useEffect, useCallback } from 'react';
import { authService } from '../services/auth';
import { apiClient } from '../services/api';
import { UserRole, LoginCredentials } from '../types';

interface AuthState {
  isAuthenticated: boolean;
  role: UserRole | null;
  loading: boolean;
}

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: authService.isAuthenticated(),
    role: authService.getRole(),
    loading: false,
  });

  const login = useCallback(async (credentials: LoginCredentials) => {
    setAuthState((prev) => ({ ...prev, loading: true }));
    try {
      const response = await apiClient.login(credentials);
      authService.setToken(response.access_token, response.role);
      setAuthState({
        isAuthenticated: true,
        role: response.role,
        loading: false,
      });
      return { success: true };
    } catch (error: any) {
      setAuthState((prev) => ({ ...prev, loading: false }));
      return {
        success: false,
        error: error.response?.data?.detail || 'Ошибка входа',
      };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiClient.logout();
    } catch (error) {
      // Ignore logout errors
    } finally {
      authService.clearAuth();
      setAuthState({
        isAuthenticated: false,
        role: null,
        loading: false,
      });
    }
  }, []);

  const isExpert = useCallback(() => {
    return authState.role === UserRole.EXPERT;
  }, [authState.role]);

  return {
    ...authState,
    login,
    logout,
    isExpert: isExpert(),
  };
}

