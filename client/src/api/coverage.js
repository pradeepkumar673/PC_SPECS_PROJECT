import { apiClient } from './client.js';

export async function fetchCoverage() {
  const response = await apiClient.get('/api/coverage');
  return response.data?.data;
}
