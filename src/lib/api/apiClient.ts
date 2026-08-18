import axios, { AxiosInstance } from 'axios';
import { COOKIES } from '@/constants/cookies';
import { getCookie } from '@/utils/cookies';

export const apiClient: AxiosInstance = axios.create({
  baseURL: '',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
  timeout: 35000,
});

apiClient.interceptors.request.use((config) => {
  const token = getCookie(COOKIES.ACCESS_TOKEN) || getCookie('auth_token');
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default apiClient;
