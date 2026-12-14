import { Router } from 'express';
import { openApiSpec } from '../docs/openapi.js';

export function createDocsRouter() {
  const router = Router();

  router.get('/openapi.json', (_req, res) => {
    res.status(200).json(openApiSpec);
  });

  return router;
}
