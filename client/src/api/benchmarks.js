import { apiClient } from './client.js';

export async function fetchPublicCommunityBenchmarks() {
  const response = await apiClient.get('/api/benchmarks/community');
  return response.data.data;
}

export async function submitBenchmarkReport(payload) {
  const response = await apiClient.post('/api/benchmarks/reports', payload);
  return response.data.data;
}

export async function fetchMyBenchmarkReports() {
  const response = await apiClient.get('/api/benchmarks/reports/mine');
  return response.data.data;
}

export async function flagBenchmarkAbuse(id, reason) {
  const response = await apiClient.post(`/api/benchmarks/reports/${encodeURIComponent(id)}/flag`, {
    reason,
  });
  return response.data.data;
}

export async function fetchAdminModerationQueue(status = 'pending') {
  const response = await apiClient.get(
    `/api/admin/benchmarks/reports?status=${encodeURIComponent(status)}`
  );
  return response.data.data;
}

export async function moderateBenchmarkReport(id, { action, reason }) {
  const response = await apiClient.post(
    `/api/admin/benchmarks/reports/${encodeURIComponent(id)}/moderate`,
    { action, reason }
  );
  return response.data.data;
}
