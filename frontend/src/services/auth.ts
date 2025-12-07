import { TokenResponse, UserRole } from '../types';

const TOKEN_KEY = 'gidroatlas_token';
const ROLE_KEY = 'gidroatlas_role';

export const authService = {
  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },

  setToken(token: string, role: UserRole): void {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(ROLE_KEY, role);
  },

  getRole(): UserRole | null {
    const role = localStorage.getItem(ROLE_KEY);
    return role as UserRole | null;
  },

  clearAuth(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ROLE_KEY);
  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  },

  isExpert(): boolean {
    return this.getRole() === UserRole.EXPERT;
  },
};

