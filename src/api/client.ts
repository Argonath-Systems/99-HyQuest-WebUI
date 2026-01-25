import axios, { AxiosError, type AxiosInstance } from 'axios';
import { Configuration, DefaultApi } from './generated';

// API configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:19133/api/v1';
const TOKEN_STORAGE_KEY = 'hyquestui_token';

// Create axios instance with interceptors
const createAxiosInstance = (): AxiosInstance => {
  const instance = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Request interceptor to add auth token
  instance.interceptors.request.use(
    (config) => {
      const token = getAuthToken();
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Response interceptor for error handling
  instance.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      if (error.response?.status === 401) {
        // Token expired or invalid
        clearAuthToken();
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }
  );

  return instance;
};

// Auth token management
export const setAuthToken = (token: string) => {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
};

export const getAuthToken = (): string | null => {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
};

export const clearAuthToken = () => {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
};

// Create API client
export const createApiClient = () => {
  const axiosInstance = createAxiosInstance();
  const configuration = new Configuration({
    basePath: API_BASE_URL,
  });

  return new DefaultApi(configuration, API_BASE_URL, axiosInstance);
};

// Default API client instance
export const apiClient = createApiClient();

// Export types
export type { ApiError } from './generated';
