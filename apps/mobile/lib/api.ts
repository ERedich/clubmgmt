import { createApiClient } from '@vm/api-client';
import { router } from 'expo-router';
import { clearTokens, getAccessToken, getRefreshToken, setTokens } from './auth';

export const api = createApiClient({
  baseUrl: process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/api',
  getToken: getAccessToken,
  getRefreshToken,
  setTokens,
  onUnauthorized: () => {
    void clearTokens().then(() => {
      router.replace('/login');
    });
  },
});
