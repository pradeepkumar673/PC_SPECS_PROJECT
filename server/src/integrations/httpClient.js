export class ProviderError extends Error {
  constructor(message, { code = 'PROVIDER_ERROR', status = null, retryable = false, cause } = {}) {
    super(message, cause ? { cause } : undefined);
    this.name = 'ProviderError';
    this.code = code;
    this.status = status;
    this.retryable = retryable;
  }
}

export class ProviderTimeoutError extends ProviderError {
  constructor(message = 'External provider request timed out', details = {}) {
    super(message, { code: 'PROVIDER_TIMEOUT', retryable: true, ...details });
    this.name = 'ProviderTimeoutError';
  }
}

export class ProviderRateLimitError extends ProviderError {
  constructor(message = 'External provider rate limit exceeded', details = {}) {
    super(message, { code: 'PROVIDER_RATE_LIMITED', status: 429, retryable: true, ...details });
    this.name = 'ProviderRateLimitError';
  }
}

export class ProviderPayloadError extends ProviderError {
  constructor(message = 'External provider returned malformed payload', details = {}) {
    super(message, { code: 'PROVIDER_MALFORMED_PAYLOAD', retryable: false, ...details });
    this.name = 'ProviderPayloadError';
  }
}

function defaultSleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseRetryAfterMs(headerValue) {
  if (!headerValue) return null;
  const seconds = Number(headerValue);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.round(seconds * 1000);
  }
  const targetTime = Date.parse(headerValue);
  if (!Number.isNaN(targetTime)) {
    return Math.max(0, targetTime - Date.now());
  }
  return null;
}

/**
 * Creates a bounded, rate-limited HTTP client with timeouts and exponential backoff.
 * Never throws unhandled rejections if callers catch ProviderError; designed so
 * external provider outages degrade gracefully without crashing the application.
 */
export function createHttpClient({
  fetchImpl = globalThis.fetch,
  sleepImpl = defaultSleep,
  timeoutMs = 8000,
  maxRetries = 2,
  baseBackoffMs = 500,
  minIntervalMs = 1500,
  userAgent = 'GamingIntelligencePlatform/0.1 (local-dev; lawful-metadata-sync)',
} = {}) {
  let nextAllowedAt = 0;

  async function enforceRateLimit() {
    if (minIntervalMs <= 0) return;
    const now = Date.now();
    if (now < nextAllowedAt) {
      await sleepImpl(nextAllowedAt - now);
    }
    nextAllowedAt = Date.now() + minIntervalMs;
  }

  async function requestJson(url, { headers = {}, method = 'GET' } = {}) {
    let lastError = null;

    for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
      await enforceRateLimit();

      const controller = new AbortController();
      const timeoutHandle = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const response = await fetchImpl(url, {
          method,
          headers: {
            Accept: 'application/json',
            'User-Agent': userAgent,
            ...headers,
          },
          signal: controller.signal,
        });

        clearTimeout(timeoutHandle);

        if (response.status === 429) {
          const retryAfterHeader = response.headers?.get?.('retry-after');
          const retryMs = parseRetryAfterMs(retryAfterHeader) ?? baseBackoffMs * 2 ** attempt;
          lastError = new ProviderRateLimitError(`HTTP 429 from ${url}`, {
            status: 429,
            retryAfterMs: retryMs,
          });
          if (attempt < maxRetries) {
            await sleepImpl(retryMs);
            continue;
          }
          throw lastError;
        }

        if (response.status >= 500 || response.status === 408) {
          lastError = new ProviderError(`HTTP ${response.status} from ${url}`, {
            code: 'PROVIDER_HTTP_ERROR',
            status: response.status,
            retryable: true,
          });
          if (attempt < maxRetries) {
            await sleepImpl(baseBackoffMs * 2 ** attempt);
            continue;
          }
          throw lastError;
        }

        if (!response.ok) {
          throw new ProviderError(`HTTP ${response.status} from ${url}`, {
            code: 'PROVIDER_HTTP_ERROR',
            status: response.status,
            retryable: false,
          });
        }

        try {
          return await response.json();
        } catch (jsonErr) {
          throw new ProviderPayloadError(`Invalid JSON response from ${url}`, {
            status: response.status,
            cause: jsonErr,
          });
        }
      } catch (err) {
        clearTimeout(timeoutHandle);

        if (err?.name === 'AbortError') {
          lastError = new ProviderTimeoutError(`Request to ${url} timed out after ${timeoutMs}ms`);
          if (attempt < maxRetries) {
            await sleepImpl(baseBackoffMs * 2 ** attempt);
            continue;
          }
          throw lastError;
        }

        if (err instanceof ProviderError) {
          if (!err.retryable || attempt >= maxRetries) {
            throw err;
          }
          lastError = err;
          continue;
        }

        lastError = new ProviderError(`Network failure requesting ${url}: ${err.message}`, {
          code: 'PROVIDER_NETWORK_ERROR',
          retryable: true,
          cause: err,
        });
        if (attempt < maxRetries) {
          await sleepImpl(baseBackoffMs * 2 ** attempt);
          continue;
        }
        throw lastError;
      }
    }

    throw lastError || new ProviderError(`Failed request to ${url}`);
  }

  return { requestJson };
}
