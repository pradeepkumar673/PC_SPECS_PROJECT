import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { getAllowedOrigins } from './config/env.js';
import { getPrismaClient } from './db/prisma.js';
import { createLogger } from './utils/logger.js';
import { ForbiddenError } from './utils/errors.js';
import { createRequestLogger } from './middleware/requestLogger.js';
import { createErrorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { createAuthMiddleware } from './middleware/auth.js';
import { createCsrfMiddleware } from './middleware/csrf.js';
import { createAuthRateLimiter } from './middleware/rateLimit.js';
import { createGamesRepository } from './repositories/games.repository.js';
import { createHardwareRepository } from './repositories/hardware.repository.js';
import { createCoverageRepository } from './repositories/coverage.repository.js';
import { createUsersRepository } from './repositories/users.repository.js';
import { createProfilesRepository } from './repositories/profiles.repository.js';
import { createEvaluationsRepository } from './repositories/evaluations.repository.js';
import { createBenchmarksRepository } from './repositories/benchmarks.repository.js';
import { createGamesService } from './services/games.service.js';
import { createHardwareService } from './services/hardware.service.js';
import { createCoverageService } from './services/coverage.service.js';
import { createAuthService } from './services/auth.service.js';
import { createProfilesService } from './services/profiles.service.js';
import { createEvaluationsService } from './services/evaluations.service.js';
import { createBenchmarksService } from './services/benchmarks.service.js';
import { createGamesController } from './controllers/games.controller.js';
import { createHardwareController } from './controllers/hardware.controller.js';
import { createCoverageController } from './controllers/coverage.controller.js';
import { createAuthController } from './controllers/auth.controller.js';
import { createProfilesController } from './controllers/profiles.controller.js';
import { createEvaluationsController } from './controllers/evaluations.controller.js';
import { createBenchmarksController } from './controllers/benchmarks.controller.js';
import { createHealthRouter } from './routes/health.routes.js';
import { createGamesRouter } from './routes/games.routes.js';
import { createHardwareRouter } from './routes/hardware.routes.js';
import { createCoverageRouter } from './routes/coverage.routes.js';
import { createAuthRouter } from './routes/auth.routes.js';
import { createProfilesRouter } from './routes/profiles.routes.js';
import { createEvaluationsRouter } from './routes/evaluations.routes.js';
import { createBenchmarksRouter } from './routes/benchmarks.routes.js';
import { createAdminRouter } from './routes/admin.routes.js';
import { createDocsRouter } from './routes/docs.routes.js';

export function createApp({
  envSource = process.env,
  prisma = null,
  logger = createLogger({ silent: envSource.NODE_ENV === 'test' }),
  rateLimitOptions = {},
} = {}) {
  const app = express();
  const allowedOrigins = getAllowedOrigins(envSource);
  const db = prisma || getPrismaClient();

  if (envSource.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
  }
  app.disable('x-powered-by');

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'none'"],
          frameAncestors: ["'none'"],
          baseUri: ["'none'"],
          formAction: ["'none'"],
        },
      },
      crossOriginResourcePolicy: { policy: 'same-site' },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    })
  );
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) {
          return callback(null, true);
        }
        if (allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new ForbiddenError(`CORS origin "${origin}" is not allowed.`));
      },
      credentials: true,
    })
  );
  app.use(cookieParser());
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));
  app.use(createRequestLogger(logger));
  app.use(createCsrfMiddleware({ envSource }));

  // Repositories
  const gamesRepository = createGamesRepository(db);
  const hardwareRepository = createHardwareRepository(db);
  const coverageRepository = createCoverageRepository(db);
  const usersRepository = createUsersRepository(db);
  const profilesRepository = createProfilesRepository(db);
  const evaluationsRepository = createEvaluationsRepository(db);
  const benchmarksRepository = createBenchmarksRepository(db);

  // Services
  const gamesService = createGamesService(gamesRepository);
  const hardwareService = createHardwareService(hardwareRepository);
  const coverageService = createCoverageService(coverageRepository);
  const authService = createAuthService({ usersRepository, envSource });
  const profilesService = createProfilesService({ profilesRepository, hardwareRepository });
  const evaluationsService = createEvaluationsService({
    evaluationsRepository,
    hardwareRepository,
  });
  const benchmarksService = createBenchmarksService({ benchmarksRepository });

  // Controllers
  const gamesController = createGamesController(gamesService);
  const hardwareController = createHardwareController(hardwareService);
  const coverageController = createCoverageController(coverageService);
  const authController = createAuthController({ authService, envSource });
  const profilesController = createProfilesController(profilesService);
  const evaluationsController = createEvaluationsController(evaluationsService);
  const benchmarksController = createBenchmarksController(benchmarksService);

  // Auth & rate limit middleware
  const { requireAuth, optionalAuth, requireRole } = createAuthMiddleware({
    prisma: db,
    envSource,
  });
  const isProduction = envSource.NODE_ENV === 'production';
  const generalApiLimiter = createAuthRateLimiter({
    windowMs: rateLimitOptions.windowMs || 15 * 60 * 1000,
    max: rateLimitOptions.generalMax ?? (isProduction ? 300 : 2000),
    enabled: rateLimitOptions.enabled ?? true,
    message: 'Too many API requests. Please try again later.',
  });
  const authLimiter = createAuthRateLimiter({
    windowMs: rateLimitOptions.windowMs,
    max: rateLimitOptions.max ?? (isProduction ? 10 : 120),
    enabled: rateLimitOptions.enabled ?? true,
    message: 'Too many authentication attempts. Please try again later.',
  });
  const submissionLimiter = createAuthRateLimiter({
    windowMs: rateLimitOptions.windowMs || 15 * 60 * 1000,
    max: rateLimitOptions.submissionMax ?? (isProduction ? 15 : 100),
    enabled: rateLimitOptions.enabled ?? true,
    message: 'Too many benchmark submissions. Please try again later.',
  });

  // Routes
  app.use('/api', generalApiLimiter);
  app.use('/api/health', createHealthRouter({ envSource, prisma: db }));
  app.use('/api/coverage', createCoverageRouter(coverageController));
  app.use('/api/games', createGamesRouter(gamesController, { evaluationsController }));
  app.use('/api/hardware', createHardwareRouter(hardwareController));
  app.use('/api/auth', createAuthRouter({ authController, requireAuth, authLimiter }));
  app.use('/api/profiles', createProfilesRouter({ profilesController, requireAuth }));
  app.use('/api/evaluations', createEvaluationsRouter({ evaluationsController, optionalAuth }));
  app.use(
    '/api/benchmarks',
    createBenchmarksRouter({ benchmarksController, requireAuth, submissionLimiter })
  );
  app.use('/api/admin', createAdminRouter({ benchmarksController, requireAuth, requireRole }));
  app.use('/api/docs', createDocsRouter());

  app.use(notFoundHandler);
  app.use(createErrorHandler(logger));

  return app;
}
