const SORT_MAP = {
  title_asc: { title: 'asc' },
  title_desc: { title: 'desc' },
  release_desc: [{ releaseDate: 'desc' }, { title: 'asc' }],
  release_asc: [{ releaseDate: 'asc' }, { title: 'asc' }],
  updated_desc: { updatedAt: 'desc' },
};

export function createGamesRepository(prisma) {
  async function findMany({
    search,
    genre,
    releaseYear,
    maxRamGb,
    hasRequirements,
    page,
    limit,
    sort,
  }) {
    const andConditions = [];
    if (search) {
      andConditions.push({
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { developer: { contains: search, mode: 'insensitive' } },
          { publisher: { contains: search, mode: 'insensitive' } },
        ],
      });
    }
    if (genre) {
      andConditions.push({ genres: { has: genre } });
    }
    if (Number.isFinite(releaseYear)) {
      const start = new Date(Date.UTC(releaseYear, 0, 1));
      const end = new Date(Date.UTC(releaseYear + 1, 0, 1));
      andConditions.push({ releaseDate: { gte: start, lt: end } });
    }
    if (Number.isFinite(maxRamGb)) {
      andConditions.push({
        requirements: {
          some: {
            ramGb: { lte: maxRamGb },
          },
        },
      });
    }
    if (hasRequirements === 'true') {
      andConditions.push({ requirements: { some: {} } });
    } else if (hasRequirements === 'false') {
      andConditions.push({ requirements: { none: {} } });
    }
    const where = andConditions.length > 0 ? { AND: andConditions } : {};

    const skip = (page - 1) * limit;
    const orderBy = SORT_MAP[sort] || SORT_MAP.title_asc;

    const [items, total] = await Promise.all([
      prisma.game.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        select: {
          id: true,
          title: true,
          slug: true,
          appId: true,
          developer: true,
          publisher: true,
          releaseDate: true,
          genres: true,
          coverUrl: true,
          sourceMetadata: true,
          verificationStatus: true,
          updatedAt: true,
          requirements: {
            orderBy: { requirementType: 'asc' },
            select: {
              requirementType: true,
              cpuText: true,
              gpuText: true,
              ramGb: true,
              storageGb: true,
              notes: true,
            },
          },
          benchmarks: {
            where: { verificationStatus: 'verified' },
            take: 3,
            orderBy: { observedAt: 'desc' },
            select: {
              resolution: true,
              preset: true,
              averageFps: true,
              low1PercentFps: true,
              gpu: { select: { model: true } },
            },
          },
          _count: {
            select: {
              requirements: true,
              benchmarks: true,
            },
          },
        },
      }),
      prisma.game.count({ where }),
    ]);

    return { items, total };
  }

  async function findBySlug(slug) {
    return prisma.game.findUnique({
      where: { slug },
      select: {
        id: true,
        title: true,
        slug: true,
        appId: true,
        developer: true,
        publisher: true,
        releaseDate: true,
        genres: true,
        coverUrl: true,
        sourceMetadata: true,
        verificationStatus: true,
        updatedAt: true,
        source: {
          select: {
            id: true,
            name: true,
            url: true,
            licenseNotes: true,
            retrievedAt: true,
          },
        },
        _count: {
          select: {
            requirements: true,
            benchmarks: true,
          },
        },
      },
    });
  }

  async function findRequirementsByGameId(gameId) {
    const game = await prisma.game.findUnique({
      where: { id: gameId },
      select: { id: true, title: true, slug: true, verificationStatus: true },
    });
    if (!game) return null;

    const requirements = await prisma.gameRequirement.findMany({
      where: { gameId },
      orderBy: { requirementType: 'asc' },
      select: {
        id: true,
        requirementType: true,
        cpuText: true,
        gpuText: true,
        ramGb: true,
        storageGb: true,
        notes: true,
        retrievedAt: true,
        source: {
          select: {
            id: true,
            name: true,
            url: true,
            licenseNotes: true,
            retrievedAt: true,
          },
        },
      },
    });

    return { game, requirements };
  }

  return {
    findMany,
    findBySlug,
    findRequirementsByGameId,
  };
}
