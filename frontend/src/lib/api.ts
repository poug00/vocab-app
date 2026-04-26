import axios from 'axios';

const isServer = typeof window === 'undefined';

export const api = axios.create({
  baseURL: isServer 
    ? 'http://backend:8000' 
    : (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'),
});

api.interceptors.request.use((config) => {
  if (!isServer) {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !isServer) {
      localStorage.removeItem('token');
      document.cookie = "vocab_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
