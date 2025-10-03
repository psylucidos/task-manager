import axios from 'axios';
import { store } from './redux/store';
import { clearToken, setToken } from './redux/slices/authSlice';
import { setError } from './redux/slices/apiErrorSlice';
import { AppConfigValues } from "@/config";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from "expo-router";

const api = axios.create({
  baseURL: AppConfigValues.serverUrl,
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

let currentlyRefreshingAuth: boolean = false;

const router = useRouter();

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const url: string = error.request.responseURL;

    if (!url.includes('auth') && error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      if (!currentlyRefreshingAuth) {
        currentlyRefreshingAuth = true;
        
        try {
          const token = await AsyncStorage.getItem('refreshToken');

          const response = await api.post('/auth/refresh', {
            refreshToken: token,
          })
            .finally(() => {
              currentlyRefreshingAuth = false;
            });

          const newAccessToken = response.data.access_token;
          store.dispatch(setToken(newAccessToken));
          originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
          await AsyncStorage.setItem('jwtToken', newAccessToken);
          return axios(originalRequest);
        } catch (err) {
          store.dispatch(clearToken());
          router.navigate("/auth");
        }
      }
    }

    if (!url.includes('auth') && !url.includes('ping')) {
      const message =
        error.response?.data?.message ||
        error.message ||
        'Something went wrong. Please try again.';
      store.dispatch(setError(message));
    }

    return Promise.reject(error);
  }
);

export default api;