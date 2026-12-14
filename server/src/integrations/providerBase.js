import crypto from 'node:crypto';

export function computePayloadHash(payload) {
  return crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
}

export function normalizeSlug(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function normalizeModelKey(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function createDisabledProviderResult(provider, reason) {
  return {
    status: 'disabled',
    provider,
    reason,
    data: null,
  };
}

export function createUnavailableProviderResult(provider, error) {
  return {
    status: 'unavailable',
    provider,
    error: {
      code: error?.code || 'PROVIDER_UNAVAILABLE',
      message: error?.message || 'External provider is unavailable.',
    },
    data: null,
  };
}
