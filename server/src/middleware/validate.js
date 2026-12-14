import { ValidationError } from '../utils/errors.js';

export function validateRequest({ body, query, params } = {}) {
  return function validateMiddleware(req, _res, next) {
    const validated = {};
    const details = [];

    if (params) {
      const parsed = params.safeParse(req.params);
      if (!parsed.success) {
        details.push(
          ...parsed.error.issues.map((issue) => ({
            location: 'params',
            path: issue.path.join('.'),
            message: issue.message,
          }))
        );
      } else {
        validated.params = parsed.data;
      }
    }

    if (query) {
      const parsed = query.safeParse(req.query);
      if (!parsed.success) {
        details.push(
          ...parsed.error.issues.map((issue) => ({
            location: 'query',
            path: issue.path.join('.'),
            message: issue.message,
          }))
        );
      } else {
        validated.query = parsed.data;
      }
    }

    if (body) {
      const parsed = body.safeParse(req.body);
      if (!parsed.success) {
        details.push(
          ...parsed.error.issues.map((issue) => ({
            location: 'body',
            path: issue.path.join('.'),
            message: issue.message,
          }))
        );
      } else {
        validated.body = parsed.data;
      }
    }

    if (details.length > 0) {
      return next(new ValidationError('Request validation failed.', details));
    }

    req.validated = validated;
    return next();
  };
}
