import { NotFoundError } from '../utils/errors.js';

export function createGamesService(gamesRepository) {
  async function listGames({
    search,
    genre,
    releaseYear,
    maxRamGb,
    hasRequirements,
    page,
    limit,
    sort,
  }) {
    const { items, total } = await gamesRepository.findMany({
      search,
      genre,
      releaseYear,
      maxRamGb,
      hasRequirements,
      page,
      limit,
      sort,
    });

    return {
      data: items.map((game) => ({
        id: game.id,
        title: game.title,
        slug: game.slug,
        appId: game.appId,
        developer: game.developer,
        publisher: game.publisher,
        releaseDate: game.releaseDate,
        genres: game.genres,
        coverUrl: game.coverUrl,
        description:
          game.sourceMetadata?.shortDescription || game.sourceMetadata?.description || null,
        verificationStatus: game.verificationStatus,
        hasRequirements: game._count.requirements > 0,
        benchmarkCount: game._count.benchmarks,
        verifiedBenchmarks: (game.benchmarks || []).map((b) => ({
          resolution: b.resolution,
          preset: b.preset,
          averageFps: b.averageFps,
          low1PercentFps: b.low1PercentFps,
          gpuModel: b.gpu?.model || null,
        })),
        requirementsSummary: (game.requirements || []).map((req) => ({
          requirementType: req.requirementType,
          cpuText: req.cpuText,
          gpuText: req.gpuText,
          ramGb: req.ramGb,
          storageGb: req.storageGb ?? null,
          notes: req.notes || null,
        })),
        updatedAt: game.updatedAt,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  async function getGameBySlug(slug) {
    const game = await gamesRepository.findBySlug(slug);
    if (!game) {
      throw new NotFoundError(`Game "${slug}" was not found.`);
    }

    return {
      id: game.id,
      title: game.title,
      slug: game.slug,
      appId: game.appId,
      developer: game.developer,
      publisher: game.publisher,
      releaseDate: game.releaseDate,
      genres: game.genres,
      coverUrl: game.coverUrl,
      sourceMetadata: game.sourceMetadata,
      verificationStatus: game.verificationStatus,
      hasRequirements: game._count.requirements > 0,
      benchmarkCount: game._count.benchmarks,
      source: game.source,
      updatedAt: game.updatedAt,
    };
  }

  async function getGameRequirements(gameId) {
    const result = await gamesRepository.findRequirementsByGameId(gameId);
    if (!result) {
      throw new NotFoundError(`Game "${gameId}" was not found.`);
    }

    return {
      game: result.game,
      requirements: result.requirements,
      notice:
        'Official minimum and recommended requirements are vendor baselines, not measured FPS benchmarks.',
    };
  }

  return {
    listGames,
    getGameBySlug,
    getGameRequirements,
  };
}
