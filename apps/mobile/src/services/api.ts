import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api';

export const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    if (err.response?.status === 401) {
      await SecureStore.deleteItemAsync('token');
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  register: (data: { email: string; phone: string; password: string; persona: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

export const profileApi = {
  create: (data: object) => api.post('/profiles', data),
  update: (data: object) => api.put('/profiles', data),
  browse: (params: object) => api.get('/profiles/browse', { params }),
  getById: (id: string) => api.get(`/profiles/${id}`),
};

export const matchApi = {
  sendInterest: (toUserId: string) => api.post('/matches/interest', { toUserId }),
  getMatches: (status?: string) => api.get('/matches', { params: { status } }),
  respond: (id: string, status: 'accepted' | 'rejected') => api.put(`/matches/${id}`, { status }),
};

export const messageApi = {
  getMessages: (matchId: string) => api.get(`/messages/${matchId}`),
};

export const subscriptionApi = {
  checkout: (plan: string) => api.post('/subscriptions/checkout', { plan }),
  status: () => api.get('/subscriptions/status'),
};
