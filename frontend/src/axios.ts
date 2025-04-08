import axios from 'axios';
import { store } from './store/store'; // <-- import the store directly

const api = axios.create({
  baseURL: process.env.REACT_APP_SERVER_URL || 'http://localhost:8000', // replace with your API base URL
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include the token
api.interceptors.request.use(
  (config) => {
    const token = store.getState().auth.token;

    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
