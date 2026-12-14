import { apiClient } from './client.js';

export async function fetchGames({
  search = '',
  genre = '',
  releaseYear = '',
  maxRamGb = '',
  hasRequirements = '',
  page = 1,
  limit = 12,
  sort = 'title_asc',
} = {}) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (genre) params.set('genre', genre);
  if (releaseYear) params.set('releaseYear', String(releaseYear));
  if (maxRamGb) params.set('maxRamGb', String(maxRamGb));
  if (hasRequirements && hasRequirements !== 'all') {
    params.set('hasRequirements', hasRequirements);
  }
  params.set('page', String(page));
  params.set('limit', String(limit));
  if (sort) params.set('sort', sort);

  const response = await apiClient.get(`/api/games?${params.toString()}`);
  return response.data;
}

export async function fetchGameBySlug(slug) {
  const response = await apiClient.get(`/api/games/${encodeURIComponent(slug)}`);
  return response.data?.data;
}

export async function fetchGameRequirements(gameId) {
  const response = await apiClient.get(`/api/games/${encodeURIComponent(gameId)}/requirements`);
  return response.data?.data;
}

export async function fetchGameBenchmarks(gameId) {
  const response = await apiClient.get(`/api/games/${encodeURIComponent(gameId)}/benchmarks`);
  return response.data?.data;
}

export async function fetchGameSettings(gameId) {
  const response = await apiClient.get(`/api/games/${encodeURIComponent(gameId)}/settings`);
  return response.data?.data;
}
