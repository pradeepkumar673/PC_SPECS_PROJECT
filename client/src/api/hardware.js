import { apiClient } from './client.js';

export async function searchLaptops({ q = '', manufacturer = '', page = 1, limit = 6 } = {}) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (manufacturer) params.set('manufacturer', manufacturer);
  params.set('page', String(page));
  params.set('limit', String(limit));

  const response = await apiClient.get(`/api/hardware/laptops/search?${params.toString()}`);
  return response.data;
}
