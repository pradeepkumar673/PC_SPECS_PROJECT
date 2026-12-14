import { apiClient } from './client.js';

export async function searchLaptops({
  q = '',
  manufacturer = '',
  page = 1,
  limit = 12,
  sort = 'model_asc',
} = {}) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (manufacturer) params.set('manufacturer', manufacturer);
  params.set('page', String(page));
  params.set('limit', String(limit));
  if (sort) params.set('sort', sort);

  const response = await apiClient.get(`/api/hardware/laptops/search?${params.toString()}`);
  return response.data;
}

export async function fetchLaptopById(id) {
  const response = await apiClient.get(`/api/hardware/laptops/${encodeURIComponent(id)}`);
  return response.data?.data;
}

export async function searchCpus({ q = '', vendor = '', page = 1, limit = 12 } = {}) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (vendor) params.set('vendor', vendor);
  params.set('page', String(page));
  params.set('limit', String(limit));

  const response = await apiClient.get(`/api/hardware/cpus/search?${params.toString()}`);
  return response.data;
}

export async function searchGpus({
  q = '',
  deviceClass = '',
  vendor = '',
  page = 1,
  limit = 12,
} = {}) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (deviceClass) params.set('deviceClass', deviceClass);
  if (vendor) params.set('vendor', vendor);
  params.set('page', String(page));
  params.set('limit', String(limit));

  const response = await apiClient.get(`/api/hardware/gpus/search?${params.toString()}`);
  return response.data;
}
