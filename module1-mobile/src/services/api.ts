/**
 * TBGenSurv — API Service
 * Axios instance with JWT auth, token refresh, and request/response logging
 */

import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import * as SecureStore from 'expo-secure-store';

const BASE_URL = __DEV__
  ? 'http://localhost:5000/api'          // Development
  : 'https://api.tbgensurv.uz.ac.zw/api'; // Production

// ── SECURE TOKEN STORAGE ──────────────────────────────────────────────
const TOKEN_KEY   = 'tbgs_access_token';
const REFRESH_KEY = 'tbgs_refresh_token';
const USER_KEY    = 'tbgs_user';

export const TokenStorage = {
  getAccessToken:  () => SecureStore.getItemAsync(TOKEN_KEY),
  getRefreshToken: () => SecureStore.getItemAsync(REFRESH_KEY),
  getUser:         () => SecureStore.getItemAsync(USER_KEY),

  setTokens: async (access: string, refresh: string) => {
    await SecureStore.setItemAsync(TOKEN_KEY,   access);
    await SecureStore.setItemAsync(REFRESH_KEY, refresh);
  },
  setUser: async (user: any) => {
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
  },
  clear: async () => {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_KEY);
    await SecureStore.deleteItemAsync(USER_KEY);
  },
};


// ── AXIOS INSTANCE ────────────────────────────────────────────────────
const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'X-Client':     'TBGenSurv-Mobile/1.0',
  },
});


// ── REQUEST INTERCEPTOR — attach JWT ──────────────────────────────────
api.interceptors.request.use(
  async (config) => {
    const token = await TokenStorage.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);


// ── RESPONSE INTERCEPTOR — handle 401, refresh token ─────────────────
let isRefreshing = false;
let failedQueue:  Array<{ resolve: (v: any) => void; reject: (e: any) => void }> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    error ? reject(error) : resolve(token);
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = await TokenStorage.getRefreshToken();
        if (!refreshToken) throw new Error('No refresh token');

        const response = await axios.post(`${BASE_URL}/auth/refresh`, {}, {
          headers: { Authorization: `Bearer ${refreshToken}` },
        });

        const { access_token } = response.data;
        await SecureStore.setItemAsync(TOKEN_KEY, access_token);

        api.defaults.headers.common.Authorization = `Bearer ${access_token}`;
        processQueue(null, access_token);

        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        await TokenStorage.clear();
        // Trigger logout — handled by auth store
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);


// ── AUTH ENDPOINTS ────────────────────────────────────────────────────
export const AuthAPI = {
  login: (username: string, password: string) =>
    api.post('/auth/login', { username, password }),

  logout: () =>
    api.delete('/auth/logout'),

  getProfile: () =>
    api.get('/auth/me'),
};


// ── SAMPLE ENDPOINTS ──────────────────────────────────────────────────
export const SampleAPI = {
  register: (data: RegisterSamplePayload) =>
    api.post('/samples/', data),

  getById: (id: string) =>
    api.get(`/samples/${id}`),

  getByCode: (code: string) =>
    api.get(`/samples/code/${code}`),

  list: (params?: SampleListParams) =>
    api.get('/samples/', { params }),

  updateStatus: (id: string, data: UpdateStatusPayload) =>
    api.put(`/samples/${id}/status`, data),

  getStats: () =>
    api.get('/samples/stats/summary'),

  getOverdue: () =>
    api.get('/samples/reports/overdue'),
};


// ── CLINIC ENDPOINTS ──────────────────────────────────────────────────
export const ClinicAPI = {
  list:  () => api.get('/clinics/'),
  getById: (id: string) => api.get(`/clinics/${id}`),
};


// ── PATIENT ENDPOINTS ─────────────────────────────────────────────────
export const PatientAPI = {
  create: (data: CreatePatientPayload) => api.post('/patients/', data),
  search: (query: string)              => api.get('/patients/search', { params: { q: query } }),
  getById: (id: string)               => api.get(`/patients/${id}`),
};


// ── TYPE DEFINITIONS ──────────────────────────────────────────────────
export interface RegisterSamplePayload {
  patient_id:      string;
  clinic_id?:      string;
  sample_type:     string;
  collection_date: string;
  collection_site?: string;
  volume_ml?:      number;
  appearance?:     string;
  notes?:          string;
  latitude?:       number;
  longitude?:      number;
}

export interface UpdateStatusPayload {
  status:       string;
  description?: string;
  location?:    string;
  latitude?:    number;
  longitude?:   number;
}

export interface CreatePatientPayload {
  age:         number;
  sex:         string;
  hiv_status?: string;
  province:    string;
  district?:   string;
}

export interface SampleListParams {
  status?:   string;
  overdue?:  string;
  province?: string;
  page?:     number;
  per_page?: number;
}

export default api;
