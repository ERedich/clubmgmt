import { createApiClient } from '@vm/api-client';
import { clearTokens, getAccessToken, getRefreshToken, setTokens } from './auth';

export const api = createApiClient({
  baseUrl: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api',
  getToken: getAccessToken,
  getRefreshToken,
  setTokens,
  onUnauthorized: () => {
    clearTokens();
    if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
      window.location.href = '/login';
    }
  },
});
