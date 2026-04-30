import { create } from 'zustand';

import { AuthState } from './index.type';
import { decodeJWT } from '@/lib/utils/decode-jwt-utils';

const initialState = {
  isAuthenticated: false,
  user: null,
  accessToken: null,
  refreshToken: null,
  selectedOrgId: null,
  tokens: null,
};

export const useAuthStore = create<AuthState>()((set) => ({
  ...initialState,
  login: (accessToken, refreshToken) => {
    const decoded = decodeJWT(accessToken);
    const orgId = decoded?.org_id ?? null;

    return set((state) => ({
      ...state,
      isAuthenticated: true,
      accessToken,
      refreshToken,
      selectedOrgId: orgId,
    }));
  },
  setAccessToken: (accessToken) => {
    const decoded = decodeJWT(accessToken);
    const orgId = decoded?.org_id ?? null;

    return set((state) => ({
      ...state,
      accessToken,
      selectedOrgId: orgId,
    }));
  },
  logout: () => set(initialState),
  setTokens: (tokens) => {
    const decoded = decodeJWT(tokens.accessToken);
    const orgId = decoded?.org_id ?? null;

    return set((state) => ({
      ...state,
      tokens,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      selectedOrgId: orgId,
    }));
  },
  setUser: (user) =>
    set((state) => ({
      ...state,
      user,
      isAuthenticated: !!user,
    })),
  reset: () => set(initialState),
}));
