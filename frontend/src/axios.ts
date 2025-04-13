import axios from 'axios';
import { store } from './store/store';

const api = axios.create({
  baseURL: process.env.REACT_APP_SERVER_URL || 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = store.getState().auth.token;
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url: string = error.request.responseURL;
    
    if (!url.includes('auth') && error.response?.status === 401) {
      window.location.href = '/auth';
    }

    return Promise.reject(error);
  }
);

export default api;