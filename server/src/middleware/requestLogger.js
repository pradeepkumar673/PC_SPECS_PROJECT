import crypto from 'node:crypto';

export function createRequestLogger(logger) {
  return function requestLogger(req, res, next) {
    const requestId = req.headers['x-request-id'] || crypto.randomUUID();
    const startedAt = Date.now();
    res.setHeader('X-Request-Id', String(requestId));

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
