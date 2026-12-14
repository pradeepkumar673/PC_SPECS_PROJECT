export function createCoverageRepository(prisma) {
  async function getCoverageStats() {
    const [
      gamesTotal,
      gamesVerified,
      laptopConfigurationsTotal,
      cpusTotal,
      gpusTotal,
      benchmarksTotal,
      sources,
    ] = await Promise.all([
      prisma.game.count(),
      prisma.game.count({ where: { verificationStatus: 'verified' } }),
      prisma.laptopConfiguration.count(),
      prisma.cPU.count(),
      prisma.gPU.count(),
      prisma.gameBenchmark.count(),
      prisma.dataSource.findMany({
        orderBy: { retrievedAt: 'desc' },
        select: {
          id: true,
          name: true,
          url: true,
          licenseNotes: true,
          retrievedAt: true,
        },
      }),
    ]);

    return {
      counts: {
        games: gamesTotal,
        verifiedGames: gamesVerified,
        laptopConfigurations: laptopConfigurationsTotal,
        cpus: cpusTotal,
        gpus: gpusTotal,
        benchmarks: benchmarksTotal,
      },
      sources,
    };
  }

  return { getCoverageStats };
}
