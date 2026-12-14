export const openApiSpec = {
  openapi: '3.1.0',
  info: {
    title: 'Gaming Intelligence Platform API',
    version: '0.1.0',
    description:
      'REST API for verified game requirements, exact laptop/CPU/GPU hardware lookup, data coverage transparency, cookie-authenticated user sessions, and saved hardware profiles.',
  },
  servers: [
    {
      url: '/api',
      description: 'API base path',
    },
  ],
  components: {
    securitySchemes: {
      cookieAuth: {
        type: 'apiKey',
        in: 'cookie',
        name: 'gip_token',
      },
      csrfToken: {
        type: 'apiKey',
        in: 'header',
        name: 'X-CSRF-Token',
      },
    },
    schemas: {
      ErrorEnvelope: {
        type: 'object',
        properties: {
          error: {
            type: 'object',
            properties: {
              code: { type: 'string', example: 'VALIDATION_ERROR' },
              message: { type: 'string', example: 'Request validation failed.' },
              details: { type: 'array', items: { type: 'object' } },
            },
            required: ['code', 'message', 'details'],
          },
        },
      },
      UserPublic: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          displayName: { type: 'string', example: 'Arjun' },
          email: { type: 'string', format: 'email', example: 'arjun@example.com' },
          role: { type: 'string', enum: ['user', 'moderator', 'admin'] },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      HardwareProfileInput: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string', example: 'My Legion 5 (140W)' },
          laptopConfigurationId: { type: 'string', nullable: true },
          customSpecsJson: {
            type: 'object',
            nullable: true,
            properties: {
              cpuId: { type: 'string' },
              gpuId: { type: 'string' },
              cpuLabel: { type: 'string' },
              gpuLabel: { type: 'string' },
              ramGb: { type: 'integer', example: 16 },
              storageGb: { type: 'integer', example: 512 },
              gpuTgpW: { type: 'integer', nullable: true, example: 115 },
              displayResolution: { type: 'string', example: '1920x1080' },
            },
          },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        summary: 'Service availability and non-secret environment readiness',
        tags: ['System'],
        responses: {
          200: {
            description: 'Service is healthy',
          },
        },
      },
    },
    '/health/ready': {
      get: {
        summary: 'Live database connectivity and production readiness check',
        tags: ['System'],
        responses: {
          200: {
            description: 'Environment and PostgreSQL connection ready',
          },
          503: {
            description: 'Database unavailable or required configuration missing',
          },
        },
      },
    },
    '/coverage': {
      get: {
        summary: 'Disclosed database counts and data source freshness',
        tags: ['System'],
        responses: {
          200: {
            description: 'Actual catalog counts and provenance sources',
          },
        },
      },
    },
    '/docs/openapi.json': {
      get: {
        summary: 'Retrieve OpenAPI 3.1 specification',
        tags: ['System'],
        responses: {
          200: { description: 'OpenAPI JSON document' },
        },
      },
    },
    '/games': {
      get: {
        summary: 'Paginated game catalog search and filtering',
        tags: ['Games'],
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'genre', in: 'query', schema: { type: 'string' } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20, maximum: 50 } },
          {
            name: 'sort',
            in: 'query',
            schema: {
              type: 'string',
              enum: ['title_asc', 'title_desc', 'release_desc', 'updated_desc'],
            },
          },
        ],
        responses: {
          200: { description: 'Paginated list of games' },
          400: { description: 'Invalid query parameters' },
        },
      },
    },
    '/games/{slug}': {
      get: {
        summary: 'Get game details and provenance by slug',
        tags: ['Games'],
        parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Game details' },
          404: { description: 'Game not found' },
        },
      },
    },
    '/games/{id}/requirements': {
      get: {
        summary: 'Get official minimum and recommended PC requirements for a game',
        tags: ['Games'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Requirements with source attribution and freshness timestamp' },
          404: { description: 'Game not found' },
        },
      },
    },
    '/games/{id}/benchmarks': {
      get: {
        summary: 'Get quality-audited public benchmark observations for a game',
        tags: ['Games'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Audited benchmark runs and dataset quality summary' },
          404: { description: 'Game not found' },
        },
      },
    },
    '/games/{id}/settings': {
      get: {
        summary: 'Get curated graphics settings catalog for a game',
        tags: ['Games'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Curated settings catalog entries and dependencies' },
          404: { description: 'Game not found' },
        },
      },
    },
    '/hardware/laptops/search': {
      get: {
        summary: 'Search exact laptop configurations',
        tags: ['Hardware'],
        parameters: [
          { name: 'q', in: 'query', schema: { type: 'string' } },
          { name: 'manufacturer', in: 'query', schema: { type: 'string' } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20, maximum: 50 } },
          {
            name: 'sort',
            in: 'query',
            schema: { type: 'string', enum: ['model_asc', 'ram_desc', 'tgp_desc'] },
          },
        ],
        responses: {
          200: { description: 'Paginated matching laptop configurations' },
        },
      },
    },
    '/hardware/laptops/{id}': {
      get: {
        summary: 'Get exact laptop configuration details',
        tags: ['Hardware'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Laptop configuration detail' },
          404: { description: 'Laptop configuration not found' },
        },
      },
    },
    '/hardware/cpus/search': {
      get: {
        summary: 'Search normalized CPU catalog',
        tags: ['Hardware'],
        parameters: [
          { name: 'q', in: 'query', schema: { type: 'string' } },
          { name: 'vendor', in: 'query', schema: { type: 'string' } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20, maximum: 50 } },
        ],
        responses: {
          200: { description: 'Paginated matching CPUs' },
        },
      },
    },
    '/hardware/gpus/search': {
      get: {
        summary: 'Search normalized GPU catalog (distinct laptop/desktop/integrated classes)',
        tags: ['Hardware'],
        parameters: [
          { name: 'q', in: 'query', schema: { type: 'string' } },
          {
            name: 'deviceClass',
            in: 'query',
            schema: { type: 'string', enum: ['laptop', 'desktop', 'integrated'] },
          },
          { name: 'vendor', in: 'query', schema: { type: 'string' } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20, maximum: 50 } },
        ],
        responses: {
          200: { description: 'Paginated matching GPUs' },
        },
      },
    },
    '/auth/register': {
      post: {
        summary: 'Register a standard user account and issue httpOnly JWT cookie',
        tags: ['Auth'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['displayName', 'email', 'password'],
                properties: {
                  displayName: { type: 'string', example: 'Arjun' },
                  email: { type: 'string', format: 'email', example: 'arjun@example.com' },
                  password: { type: 'string', minLength: 8, example: 'StrongPass123!' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Account created and cookies issued' },
          400: { description: 'Validation error' },
          409: { description: 'Email already registered' },
          429: { description: 'Rate limit exceeded' },
        },
      },
    },
    '/auth/login': {
      post: {
        summary: 'Authenticate user and issue httpOnly JWT cookie',
        tags: ['Auth'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email', example: 'arjun@example.com' },
                  password: { type: 'string', example: 'StrongPass123!' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Authenticated and cookies issued' },
          401: { description: 'Invalid credentials' },
          429: { description: 'Rate limit exceeded' },
        },
      },
    },
    '/auth/logout': {
      post: {
        summary: 'Clear session cookies',
        tags: ['Auth'],
        security: [{ cookieAuth: [], csrfToken: [] }],
        responses: {
          200: { description: 'Logged out' },
          403: { description: 'Invalid CSRF token when authenticated' },
        },
      },
    },
    '/auth/me': {
      get: {
        summary: 'Get currently authenticated user profile',
        tags: ['Auth'],
        security: [{ cookieAuth: [] }],
        responses: {
          200: { description: 'Current authenticated user' },
          401: { description: 'Not authenticated' },
        },
      },
    },
    '/profiles/hardware': {
      get: {
        summary: 'List current user saved hardware profiles',
        tags: ['Profiles'],
        security: [{ cookieAuth: [] }],
        responses: {
          200: { description: 'Owned hardware profiles' },
          401: { description: 'Not authenticated' },
        },
      },
      post: {
        summary: 'Create a saved hardware profile',
        tags: ['Profiles'],
        security: [{ cookieAuth: [], csrfToken: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/HardwareProfileInput' },
            },
          },
        },
        responses: {
          201: { description: 'Hardware profile created' },
          400: { description: 'Validation error' },
          401: { description: 'Not authenticated' },
          403: { description: 'Invalid CSRF token' },
        },
      },
    },
    '/profiles/hardware/{id}': {
      patch: {
        summary: 'Update an owned hardware profile',
        tags: ['Profiles'],
        security: [{ cookieAuth: [], csrfToken: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Hardware profile updated' },
          401: { description: 'Not authenticated' },
          403: { description: 'Forbidden (not owner or invalid CSRF)' },
          404: { description: 'Profile not found' },
        },
      },
      delete: {
        summary: 'Delete an owned hardware profile',
        tags: ['Profiles'],
        security: [{ cookieAuth: [], csrfToken: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          204: { description: 'Hardware profile deleted' },
          401: { description: 'Not authenticated' },
          403: { description: 'Forbidden (not owner or invalid CSRF)' },
          404: { description: 'Profile not found' },
        },
      },
    },
    '/evaluations/compatibility': {
      post: {
        summary: 'Run deterministic compatibility evaluation against game requirements',
        tags: ['Evaluations'],
        responses: {
          201: { description: 'Compatibility evaluation created and stored' },
          400: { description: 'Validation error' },
          404: { description: 'Game or hardware configuration not found' },
        },
      },
    },
    '/evaluations/fps': {
      post: {
        summary:
          'Run benchmark-backed FPS estimation hierarchy (direct -> interpolation -> calibrated model -> unavailable)',
        tags: ['Evaluations'],
        responses: {
          201: { description: 'FPS evaluation and resolution/preset matrix stored' },
          400: { description: 'Validation error' },
          404: { description: 'Game or hardware configuration not found' },
        },
      },
    },
    '/evaluations/settings': {
      post: {
        summary:
          'Generate evidence-backed or conservative heuristic graphics settings recommendations',
        tags: ['Evaluations'],
        responses: {
          201: { description: 'Settings recommendation profile stored' },
          400: { description: 'Validation error' },
          404: { description: 'Game or hardware configuration not found' },
        },
      },
    },
    '/evaluations/laptop/{configurationId}/overview': {
      get: {
        summary:
          'Get catalog-scoped laptop gaming overview and X of Y evaluated games playability stats',
        tags: ['Evaluations'],
        parameters: [
          { name: 'configurationId', in: 'path', required: true, schema: { type: 'string' } },
          { name: 'genre', in: 'query', schema: { type: 'string' } },
          { name: 'resolution', in: 'query', schema: { type: 'string' } },
          { name: 'targetFps', in: 'query', schema: { type: 'integer', default: 60 } },
          {
            name: 'policy',
            in: 'query',
            schema: { type: 'string', enum: ['strict_target', 'include_compromises'] },
          },
        ],
        responses: {
          200: { description: 'Disclosed laptop gaming overview' },
          404: { description: 'Laptop configuration not found' },
        },
      },
    },
    '/evaluations/laptops/compare': {
      get: {
        summary: 'Side-by-side comparison of 2-4 exact laptop configurations',
        tags: ['Evaluations'],
        parameters: [{ name: 'ids', in: 'query', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Side-by-side hardware and per-game evidence comparison' },
          400: { description: 'Invalid comparison IDs' },
          404: { description: 'One or more laptop configurations not found' },
        },
      },
    },
    '/evaluations/{id}': {
      get: {
        summary: 'Retrieve stored compatibility evaluation result by ID',
        tags: ['Evaluations'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Stored compatibility evaluation with provenance' },
          401: { description: 'Authentication required for private user evaluation' },
          403: { description: 'Forbidden' },
          404: { description: 'Evaluation not found' },
        },
      },
    },
    '/benchmarks/community': {
      get: {
        summary: 'Public list of approved community benchmark samples and methodology disclosure',
        tags: ['Community'],
        responses: { 200: { description: 'Approved community benchmarks' } },
      },
    },
    '/benchmarks/reports': {
      post: {
        summary: 'Submit a structured community benchmark report (enters pending moderation)',
        tags: ['Community'],
        security: [{ cookieAuth: [], csrfToken: [] }],
        responses: {
          201: { description: 'Pending report submitted' },
          400: { description: 'Validation error' },
          401: { description: 'Not authenticated' },
        },
      },
    },
    '/benchmarks/reports/mine': {
      get: {
        summary: 'List current user community benchmark submissions and moderation status',
        tags: ['Community'],
        security: [{ cookieAuth: [] }],
        responses: {
          200: { description: 'User submission history' },
          401: { description: 'Not authenticated' },
        },
      },
    },
    '/benchmarks/reports/{id}/flag': {
      post: {
        summary: 'Flag a community benchmark submission for moderator abuse/outlier inspection',
        tags: ['Community'],
        security: [{ cookieAuth: [], csrfToken: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Abuse flag recorded' },
          401: { description: 'Not authenticated' },
        },
      },
    },
    '/admin/benchmarks/reports': {
      get: {
        summary: 'Moderator/Admin queue of community benchmark submissions and audit logs',
        tags: ['Admin'],
        security: [{ cookieAuth: [] }],
        responses: {
          200: { description: 'Moderation queue and audit trail' },
          403: { description: 'Forbidden' },
        },
      },
    },
    '/admin/benchmarks/reports/{id}/moderate': {
      post: {
        summary: 'Approve or reject a pending community benchmark submission (audited)',
        tags: ['Admin'],
        security: [{ cookieAuth: [], csrfToken: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Moderation decision persisted & logged' },
          403: { description: 'Forbidden' },
        },
      },
    },
  },
};
