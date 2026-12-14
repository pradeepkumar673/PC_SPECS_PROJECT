import { apiClient } from './client.js';

export async function runCompatibilityEvaluation(payload) {
  const response = await apiClient.post('/api/evaluations/compatibility', payload);
  return response.data.data;
}

export async function runFpsEvaluation(payload) {
  const response = await apiClient.post('/api/evaluations/fps', payload);
  return response.data.data;
}

export async function runSettingsEvaluation(payload) {
  const response = await apiClient.post('/api/evaluations/settings', payload);
  return response.data.data;
}

export async function fetchCompatibilityEvaluation(id) {
  const response = await apiClient.get(`/api/evaluations/${encodeURIComponent(id)}`);
  return response.data.data;
}

export async function fetchLaptopOverview(configurationId, params = {}) {
  const sp = new URLSearchParams();
  if (params.genre) sp.set('genre', params.genre);
  if (params.resolution) sp.set('resolution', params.resolution);
  if (params.targetFps) sp.set('targetFps', String(params.targetFps));
  if (params.preset) sp.set('preset', params.preset);
  if (params.policy) sp.set('policy', params.policy);

  const qs = sp.toString();
  const response = await apiClient.get(
    `/api/evaluations/laptop/${encodeURIComponent(configurationId)}/overview${qs ? `?${qs}` : ''}`
  );
  return response.data.data;
}

export async function fetchLaptopComparison(ids = [], params = {}) {
  const sp = new URLSearchParams();
  sp.set('ids', ids.join(','));
  if (params.genre) sp.set('genre', params.genre);
  if (params.resolution) sp.set('resolution', params.resolution);
  if (params.targetFps) sp.set('targetFps', String(params.targetFps));
  if (params.preset) sp.set('preset', params.preset);
  if (params.policy) sp.set('policy', params.policy);

  const response = await apiClient.get(`/api/evaluations/laptops/compare?${sp.toString()}`);
  return response.data.data;
}
