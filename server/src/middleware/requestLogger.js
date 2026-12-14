import crypto from 'node:crypto';

export function createRequestLogger(logger) {
  return function requestLogger(req, res, next) {
    const rawId = req.headers['x-request-id'];
    const requestId =
      typeof rawId === 'string' && rawId.trim()
        ? rawId.replace(/[\r\n]/g, '').slice(0, 64)
        : crypto.randomUUID();
    req.requestId = requestId;
    const startedAt = Date.now();
    res.setHeader('X-Request-Id', requestId);

    res.on('finish', () => {
      logger.info('http_request', {
        requestId: String(requestId),
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        durationMs: Date.now() - startedAt,
      });
    });

    next();
  };
}
