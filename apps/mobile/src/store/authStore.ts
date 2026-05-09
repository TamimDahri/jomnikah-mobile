import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { IUser, Persona } from '@jomnikah/shared';
import { authApi } from '../services/api';

interface AuthState {
  user: IUser | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { email: string; phone: string; password: string; persona: Persona }) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,

  login: async (email, password) => {
    const res = await authApi.login({ email, password });
    const { token, ...user } = res.data;
    await SecureStore.setItemAsync('token', token);
    set({ token, user, isAuthenticated: true });
  },

  register: async (data) => {
    const res = await authApi.register(data);
    const { token, ...user } = res.data;
    await SecureStore.setItemAsync('token', token);
    set({ token, user, isAuthenticated: true });
  },

  logout: async () => {
    await SecureStore.deleteItemAsync('token');
    set({ user: null, token: null, isAuthenticated: false });
  },

  loadUser: async () => {
    try {
      const token = await SecureStore.getItemAsync('token');
      if (!token) { set({ isLoading: false }); return; }
      const res = await authApi.me();
      set({ user: res.data.user, token, isAuthenticated: true, isLoading: false });
    } catch {
      await SecureStore.deleteItemAsync('token');
      set({ isLoading: false });
    }
  },
}));
