import axios from 'axios';

const baseURL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 10000,
});

export async function fetchApiHealth() {
  const response = await apiClient.get('/api/health');
  return response.data;
}
