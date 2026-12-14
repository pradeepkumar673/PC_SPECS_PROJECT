import { Router } from 'express';
import { validateRequest } from '../middleware/validate.js';
import {
  laptopIdParamsSchema,
  searchCpusQuerySchema,
  searchGpusQuerySchema,
  searchLaptopsQuerySchema,
} from '../validators/hardware.validators.js';

export function createHardwareRouter(hardwareController) {
  const router = Router();

  router.get(
    '/laptops/search',
    validateRequest({ query: searchLaptopsQuerySchema }),
    hardwareController.searchLaptops
  );
  router.get(
    '/laptops/:id',
    validateRequest({ params: laptopIdParamsSchema }),
    hardwareController.getLaptopById
  );
  router.get(
    '/cpus/search',
    validateRequest({ query: searchCpusQuerySchema }),
    hardwareController.searchCpus
  );
  router.get(
    '/gpus/search',
    validateRequest({ query: searchGpusQuerySchema }),
    hardwareController.searchGpus
  );

  return router;
}
