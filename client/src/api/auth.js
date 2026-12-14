import { apiClient, setCsrfToken } from './client.js';

export async function registerUser({ displayName, email, password }) {
  const response = await apiClient.post('/api/auth/register', {
    displayName,
    email,
    password,
  });
  const payload = response.data?.data;
  if (payload?.csrfToken) setCsrfToken(payload.csrfToken);
  return payload?.user;
}

export async function loginUser({ email, password }) {
  const response = await apiClient.post('/api/auth/login', { email, password });
  const payload = response.data?.data;
  if (payload?.csrfToken) setCsrfToken(payload.csrfToken);
  return payload?.user;
}

export async function logoutUser() {
  await apiClient.post('/api/auth/logout');
  setCsrfToken(null);
}

export async function fetchCurrentUser() {
  const response = await apiClient.get('/api/auth/me');
  const payload = response.data?.data;
  if (payload?.csrfToken) setCsrfToken(payload.csrfToken);
  return payload?.user || null;
}
