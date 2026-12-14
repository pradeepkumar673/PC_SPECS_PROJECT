import { apiClient } from './client.js';

export async function fetchMyProfiles() {
  const response = await apiClient.get('/api/profiles/hardware');
  return response.data?.data || [];
}

export async function createHardwareProfile({
  name,
  laptopConfigurationId = null,
  customSpecsJson = null,
}) {
  const response = await apiClient.post('/api/profiles/hardware', {
    name,
    laptopConfigurationId,
    customSpecsJson,
  });
  return response.data?.data;
}

export async function updateHardwareProfile(id, patch) {
  const response = await apiClient.patch(`/api/profiles/hardware/${encodeURIComponent(id)}`, patch);
  return response.data?.data;
}

export async function deleteHardwareProfile(id) {
  await apiClient.delete(`/api/profiles/hardware/${encodeURIComponent(id)}`);
}
