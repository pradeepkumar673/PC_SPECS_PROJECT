import { ZodError } from 'zod';
import { AppError } from '../utils/errors.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.originalUrl} was not found.`,
      details: [],
    },
  });
}

export function createErrorHandler(logger) {
  return function errorHandler(err, req, res, _next) {
    if (err instanceof AppError) {
      return res.status(err.status).json({
        error: {
          code: err.code,
          message: err.message,
          details: err.details || [],
        },
      });
    }

    if (err instanceof ZodError) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Request validation failed.',
          details: err.issues.map((issue) => ({
            path: issue.path.join('.'),
            message: issue.message,
          })),
        },
      });
    }

    if (err?.code === 'P2002') {
      return res.status(409).json({
        error: {
          code: 'CONFLICT',
          message: 'A record with those unique details already exists.',
          details: [],
        },
      });
    }

    if (err?.code === 'P2025') {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Requested record was not found.',
          details: [],
        },
      });
    }

    const status = err?.status || 500;
    if (status >= 500 && logger) {
      logger.error('unhandled_server_error', {
        requestId: req.requestId || null,
        path: req.path,
        method: req.method,
        errorMessage: err?.message || 'Unknown error',
      });
    }

    return res.status(status).json({
      error: {
        code: err?.code || 'INTERNAL_SERVER_ERROR',
        message: status >= 500 ? 'An unexpected server error occurred.' : err.message,
        requestId: req.requestId || undefined,
        details: [],
      },
    });
  };
}
