import axios from 'axios';

const client = axios.create({
  baseURL: `${(import.meta.env.VITE_API_URL || 'http://127.0.0.1:8001').replace(/\/$/, '')}/api`,
  headers: { Accept: 'application/json' },
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('rvm_user_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('rvm_user_token');
    }
    return Promise.reject(error);
  }
);

export default client;
