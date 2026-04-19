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