export function createCoverageService(coverageRepository) {
  async function getCoverage() {
    const stats = await coverageRepository.getCoverageStats();
    const lastUpdatedAt = stats.sources.length > 0 ? stats.sources[0].retrievedAt : null;

    return {
      counts: stats.counts,
      lastUpdatedAt,
      sources: stats.sources,
      disclosure:
        'Catalog percentages and evaluations apply strictly to the disclosed games and verified hardware configurations present in this database.',
    };
  }

  return { getCoverage };
}
