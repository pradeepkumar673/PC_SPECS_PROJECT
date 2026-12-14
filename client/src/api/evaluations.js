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
