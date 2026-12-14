import 'dotenv/config';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { PrismaClient } from '@prisma/client';

function sha256Json(payload) {
  return crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
}

/**
 * Idempotent DEVELOPMENT SAMPLE seed.
 *
 * All seeded hardware, game, and requirement records are explicitly marked as
 * `sample` (never production verified truth), and ZERO GameBenchmark FPS
 * records are seeded so no fabricated FPS measurements enter the database.
 */
export async function runSeed(prisma) {
  const sampleRetrievedAt = new Date('2026-12-14T00:00:00.000Z');
  const startedAt = new Date();

  const sampleSource = await prisma.dataSource.upsert({
    where: { name: 'DEVELOPMENT_SAMPLE_FIXTURES' },
    update: {
      url: 'https://example.invalid/development-sample-fixtures',
      licenseNotes:
        'DEVELOPMENT SAMPLE ONLY — Illustrative placeholder records for local schema/UI verification. Never use as production measurements.',
      retrievedAt: sampleRetrievedAt,
    },
    create: {
      name: 'DEVELOPMENT_SAMPLE_FIXTURES',
      url: 'https://example.invalid/development-sample-fixtures',
      licenseNotes:
        'DEVELOPMENT SAMPLE ONLY — Illustrative placeholder records for local schema/UI verification. Never use as production measurements.',
      retrievedAt: sampleRetrievedAt,
    },
  });

  // 1. Manufacturers (distinct from families and exact configurations)
  const lenovo = await prisma.manufacturer.upsert({
    where: { normalizedName: 'lenovo' },
    update: { name: 'Lenovo (Sample)' },
    create: { name: 'Lenovo (Sample)', normalizedName: 'lenovo' },
  });

  const asus = await prisma.manufacturer.upsert({
    where: { normalizedName: 'asus' },
    update: { name: 'ASUS (Sample)' },
    create: { name: 'ASUS (Sample)', normalizedName: 'asus' },
  });

  // 2. Laptop Families (never conflated with exact configurations)
  const legion5Family = await prisma.laptopFamily.upsert({
    where: { normalizedKey: 'lenovo-legion-legion-5' },
    update: {
      manufacturerId: lenovo.id,
      series: 'Legion',
      modelFamily: 'Legion 5 (Sample Family)',
    },
    create: {
      manufacturerId: lenovo.id,
      series: 'Legion',
      modelFamily: 'Legion 5 (Sample Family)',
      normalizedKey: 'lenovo-legion-legion-5',
    },
  });

  const rogZephyrusFamily = await prisma.laptopFamily.upsert({
    where: { normalizedKey: 'asus-rog-zephyrus-g14' },
    update: {
      manufacturerId: asus.id,
      series: 'ROG Zephyrus',
      modelFamily: 'Zephyrus G14 (Sample Family)',
    },
    create: {
      manufacturerId: asus.id,
      series: 'ROG Zephyrus',
      modelFamily: 'Zephyrus G14 (Sample Family)',
      normalizedKey: 'asus-rog-zephyrus-g14',
    },
  });

  // 3. CPUs (clearly tagged sample/unverified)
  const cpuRyzen7 = await prisma.cPU.upsert({
    where: { normalizedModelKey: 'amd-ryzen-7-7840hs-sample' },
    update: {
      vendor: 'AMD',
      model: 'Ryzen 7 7840HS [Sample]',
      cores: 8,
      threads: 16,
      baseClockMhz: 3800,
      boostClockMhz: 5100,
      benchmarkScore: null,
      benchmarkSource: null,
      verificationStatus: 'sample',
      sourceId: sampleSource.id,
    },
    create: {
      vendor: 'AMD',
      model: 'Ryzen 7 7840HS [Sample]',
      normalizedModelKey: 'amd-ryzen-7-7840hs-sample',
      cores: 8,
      threads: 16,
      baseClockMhz: 3800,
      boostClockMhz: 5100,
      benchmarkScore: null,
      benchmarkSource: null,
      verificationStatus: 'sample',
      sourceId: sampleSource.id,
    },
  });

  const cpuIntelI7 = await prisma.cPU.upsert({
    where: { normalizedModelKey: 'intel-core-i7-13620h-sample' },
    update: {
      vendor: 'Intel',
      model: 'Core i7-13620H [Sample]',
      cores: 10,
      threads: 16,
      baseClockMhz: 2400,
      boostClockMhz: 4900,
      benchmarkScore: null,
      benchmarkSource: null,
      verificationStatus: 'sample',
      sourceId: sampleSource.id,
    },
    create: {
      vendor: 'Intel',
      model: 'Core i7-13620H [Sample]',
      normalizedModelKey: 'intel-core-i7-13620h-sample',
      cores: 10,
      threads: 16,
      baseClockMhz: 2400,
      boostClockMhz: 4900,
      benchmarkScore: null,
      benchmarkSource: null,
      verificationStatus: 'sample',
      sourceId: sampleSource.id,
    },
  });

  // 4. GPUs — Keep laptop, desktop, and integrated deviceClass strictly distinct
  const gpuRtx4060Laptop = await prisma.gPU.upsert({
    where: {
      normalizedModelKey_deviceClass: {
        normalizedModelKey: 'nvidia-geforce-rtx-4060-sample',
        deviceClass: 'laptop',
      },
    },
    update: {
      vendor: 'NVIDIA',
      model: 'GeForce RTX 4060 Laptop GPU [Sample]',
      vramGb: 8,
      architecture: 'Ada Lovelace',
      tgpMinW: 35,
      tgpMaxW: 140,
      benchmarkScore: null,
      benchmarkSource: null,
      verificationStatus: 'sample',
      sourceId: sampleSource.id,
    },
    create: {
      vendor: 'NVIDIA',
      model: 'GeForce RTX 4060 Laptop GPU [Sample]',
      deviceClass: 'laptop',
      normalizedModelKey: 'nvidia-geforce-rtx-4060-sample',
      vramGb: 8,
      architecture: 'Ada Lovelace',
      tgpMinW: 35,
      tgpMaxW: 140,
      benchmarkScore: null,
      benchmarkSource: null,
      verificationStatus: 'sample',
      sourceId: sampleSource.id,
    },
  });

  const gpuRtx4060Desktop = await prisma.gPU.upsert({
    where: {
      normalizedModelKey_deviceClass: {
        normalizedModelKey: 'nvidia-geforce-rtx-4060-sample',
        deviceClass: 'desktop',
      },
    },
    update: {
      vendor: 'NVIDIA',
      model: 'GeForce RTX 4060 Desktop GPU [Sample]',
      vramGb: 8,
      architecture: 'Ada Lovelace',
      tgpMinW: 115,
      tgpMaxW: 115,
      benchmarkScore: null,
      benchmarkSource: null,
      verificationStatus: 'sample',
      sourceId: sampleSource.id,
    },
    create: {
      vendor: 'NVIDIA',
      model: 'GeForce RTX 4060 Desktop GPU [Sample]',
      deviceClass: 'desktop',
      normalizedModelKey: 'nvidia-geforce-rtx-4060-sample',
      vramGb: 8,
      architecture: 'Ada Lovelace',
      tgpMinW: 115,
      tgpMaxW: 115,
      benchmarkScore: null,
      benchmarkSource: null,
      verificationStatus: 'sample',
      sourceId: sampleSource.id,
    },
  });

  const gpuRadeon780mIntegrated = await prisma.gPU.upsert({
    where: {
      normalizedModelKey_deviceClass: {
        normalizedModelKey: 'amd-radeon-780m-sample',
        deviceClass: 'integrated',
      },
    },
    update: {
      vendor: 'AMD',
      model: 'Radeon 780M Integrated [Sample]',
      vramGb: 0,
      architecture: 'RDNA 3',
      tgpMinW: null,
      tgpMaxW: null,
      benchmarkScore: null,
      benchmarkSource: null,
      verificationStatus: 'sample',
      sourceId: sampleSource.id,
    },
    create: {
      vendor: 'AMD',
      model: 'Radeon 780M Integrated [Sample]',
      deviceClass: 'integrated',
      normalizedModelKey: 'amd-radeon-780m-sample',
      vramGb: 0,
      architecture: 'RDNA 3',
      tgpMinW: null,
      tgpMaxW: null,
      benchmarkScore: null,
      benchmarkSource: null,
      verificationStatus: 'sample',
      sourceId: sampleSource.id,
    },
  });

  // 5. Exact Laptop Configurations
  const legionConfig = await prisma.laptopConfiguration.upsert({
    where: { exactModelCode: 'SAMPLE-82Y90001US' },
    update: {
      familyId: legion5Family.id,
      cpuId: cpuRyzen7.id,
      gpuId: gpuRtx4060Laptop.id,
      ramGb: 16,
      ramType: 'DDR5-5600',
      storageGb: 512,
      displayResolution: '2560x1600',
      refreshRateHz: 165,
      gpuTgpW: 140,
      region: 'Sample-US',
      verificationStatus: 'sample',
      sourceId: sampleSource.id,
    },
    create: {
      familyId: legion5Family.id,
      exactModelCode: 'SAMPLE-82Y90001US',
      cpuId: cpuRyzen7.id,
      gpuId: gpuRtx4060Laptop.id,
      ramGb: 16,
      ramType: 'DDR5-5600',
      storageGb: 512,
      displayResolution: '2560x1600',
      refreshRateHz: 165,
      gpuTgpW: 140,
      region: 'Sample-US',
      verificationStatus: 'sample',
      sourceId: sampleSource.id,
    },
  });

  const legionConfigAlt = await prisma.laptopConfiguration.upsert({
    where: { exactModelCode: 'SAMPLE-82Y90002US' },
    update: {
      familyId: legion5Family.id,
      cpuId: cpuIntelI7.id,
      gpuId: gpuRtx4060Laptop.id,
      ramGb: 32,
      ramType: 'DDR5-5200',
      storageGb: 1024,
      displayResolution: '1920x1080',
      refreshRateHz: 144,
      gpuTgpW: 115,
      region: 'Sample-US',
      verificationStatus: 'sample',
      sourceId: sampleSource.id,
    },
    create: {
      familyId: legion5Family.id,
      exactModelCode: 'SAMPLE-82Y90002US',
      cpuId: cpuIntelI7.id,
      gpuId: gpuRtx4060Laptop.id,
      ramGb: 32,
      ramType: 'DDR5-5200',
      storageGb: 1024,
      displayResolution: '1920x1080',
      refreshRateHz: 144,
      gpuTgpW: 115,
      region: 'Sample-US',
      verificationStatus: 'sample',
      sourceId: sampleSource.id,
    },
  });

  const zephyrusConfig = await prisma.laptopConfiguration.upsert({
    where: { exactModelCode: 'SAMPLE-GA402XV-G14' },
    update: {
      familyId: rogZephyrusFamily.id,
      cpuId: cpuIntelI7.id,
      gpuId: gpuRadeon780mIntegrated.id,
      ramGb: 16,
      ramType: 'LPDDR5',
      storageGb: 512,
      displayResolution: '1920x1200',
      refreshRateHz: 144,
      gpuTgpW: null,
      region: 'Sample-Global',
      verificationStatus: 'sample',
      sourceId: sampleSource.id,
    },
    create: {
      familyId: rogZephyrusFamily.id,
      exactModelCode: 'SAMPLE-GA402XV-G14',
      cpuId: cpuIntelI7.id,
      gpuId: gpuRadeon780mIntegrated.id,
      ramGb: 16,
      ramType: 'LPDDR5',
      storageGb: 512,
      displayResolution: '1920x1200',
      refreshRateHz: 144,
      gpuTgpW: null,
      region: 'Sample-Global',
      verificationStatus: 'sample',
      sourceId: sampleSource.id,
    },
  });

  // 6. Sample Games & Requirements (explicitly labelled sample; no fabricated benchmarks)
  const sampleGamePayload = {
    title: 'Sample Action RPG (Dev Fixture)',
    slug: 'sample-action-rpg-dev-fixture',
    appId: null,
    developer: 'Sample Studio',
    publisher: 'Sample Publisher',
    genres: ['Action', 'RPG'],
    note: 'DEVELOPMENT SAMPLE ONLY',
  };

  const sampleGame = await prisma.game.upsert({
    where: { slug: sampleGamePayload.slug },
    update: {
      title: sampleGamePayload.title,
      developer: sampleGamePayload.developer,
      publisher: sampleGamePayload.publisher,
      genres: sampleGamePayload.genres,
      sourceMetadata: { developmentSample: true, warning: 'Not an official game record' },
      verificationStatus: 'sample',
      sourceId: sampleSource.id,
    },
    create: {
      title: sampleGamePayload.title,
      slug: sampleGamePayload.slug,
      appId: null,
      developer: sampleGamePayload.developer,
      publisher: sampleGamePayload.publisher,
      genres: sampleGamePayload.genres,
      sourceMetadata: { developmentSample: true, warning: 'Not an official game record' },
      verificationStatus: 'sample',
      sourceId: sampleSource.id,
    },
  });

  await prisma.gameRequirement.upsert({
    where: {
      gameId_requirementType: {
        gameId: sampleGame.id,
        requirementType: 'minimum',
      },
    },
    update: {
      cpuText: 'Sample 6-core x86_64 CPU',
      gpuText: 'Sample 6 GB VRAM GPU',
      ramGb: 16,
      storageGb: 70,
      notes: 'DEVELOPMENT SAMPLE ONLY — Official requirements are not FPS benchmarks.',
      sourceId: sampleSource.id,
      retrievedAt: sampleRetrievedAt,
    },
    create: {
      gameId: sampleGame.id,
      requirementType: 'minimum',
      cpuText: 'Sample 6-core x86_64 CPU',
      gpuText: 'Sample 6 GB VRAM GPU',
      ramGb: 16,
      storageGb: 70,
      notes: 'DEVELOPMENT SAMPLE ONLY — Official requirements are not FPS benchmarks.',
      sourceId: sampleSource.id,
      retrievedAt: sampleRetrievedAt,
    },
  });

  await prisma.gameRequirement.upsert({
    where: {
      gameId_requirementType: {
        gameId: sampleGame.id,
        requirementType: 'recommended',
      },
    },
    update: {
      cpuText: 'Sample 8-core x86_64 CPU',
      gpuText: 'Sample 8 GB VRAM GPU',
      ramGb: 16,
      storageGb: 70,
      notes: 'DEVELOPMENT SAMPLE ONLY — Official requirements are not FPS benchmarks.',
      sourceId: sampleSource.id,
      retrievedAt: sampleRetrievedAt,
    },
    create: {
      gameId: sampleGame.id,
      requirementType: 'recommended',
      cpuText: 'Sample 8-core x86_64 CPU',
      gpuText: 'Sample 8 GB VRAM GPU',
      ramGb: 16,
      storageGb: 70,
      notes: 'DEVELOPMENT SAMPLE ONLY — Official requirements are not FPS benchmarks.',
      sourceId: sampleSource.id,
      retrievedAt: sampleRetrievedAt,
    },
  });

  // 6b. Sample GameSettingProfiles & Rule Baselines (curated catalog keys; heuristic until verified benchmarks exist)
  const sampleSettingsRuleVersion = '1.0.0-sample';
  const sampleSettingProfiles = [
    {
      settingKey: 'texture_quality',
      displayName: 'Texture Quality',
      settingType: 'enum',
      allowedValuesJson: { values: ['Low', 'Medium', 'High', 'Ultra'], minVramForHigh: 8 },
      performanceImpact: 'medium',
      visualImpact: 'high',
    },
    {
      settingKey: 'shadow_quality',
      displayName: 'Shadow Resolution',
      settingType: 'enum',
      allowedValuesJson: { values: ['Low', 'Medium', 'High', 'Ultra'], minVramForHigh: 8 },
      performanceImpact: 'high',
      visualImpact: 'medium',
    },
    {
      settingKey: 'volumetric_fog',
      displayName: 'Volumetric Fog & Lighting',
      settingType: 'enum',
      allowedValuesJson: { values: ['Low', 'Medium', 'High'] },
      performanceImpact: 'high',
      visualImpact: 'low',
    },
    {
      settingKey: 'ray_traced_reflections',
      displayName: 'Ray-Traced Reflections',
      settingType: 'toggle',
      allowedValuesJson: {
        values: ['Off', 'On'],
        requiredTechnology: 'ray_tracing',
        minVramForHigh: 8,
      },
      performanceImpact: 'critical',
      visualImpact: 'medium',
    },
    {
      settingKey: 'upscaling_mode',
      displayName: 'Upscaling Mode',
      settingType: 'enum',
      allowedValuesJson: {
        values: ['Native', 'DLSS Quality', 'FSR Quality', 'XeSS Quality'],
      },
      performanceImpact: 'high',
      visualImpact: 'low',
    },
    {
      settingKey: 'frame_generation',
      displayName: 'DLSS Frame Generation',
      settingType: 'toggle',
      allowedValuesJson: {
        values: ['Off', 'On'],
        requiredTechnology: 'frame_generation',
      },
      performanceImpact: 'high',
      visualImpact: 'low',
    },
  ];

  for (const sp of sampleSettingProfiles) {
    await prisma.gameSettingProfile.upsert({
      where: {
        gameId_settingKey_ruleVersion: {
          gameId: sampleGame.id,
          settingKey: sp.settingKey,
          ruleVersion: sampleSettingsRuleVersion,
        },
      },
      update: {
        gameVersion: '1.0-sample',
        displayName: sp.displayName,
        settingType: sp.settingType,
        allowedValuesJson: sp.allowedValuesJson,
        performanceImpact: sp.performanceImpact,
        visualImpact: sp.visualImpact,
      },
      create: {
        gameId: sampleGame.id,
        gameVersion: '1.0-sample',
        settingKey: sp.settingKey,
        displayName: sp.displayName,
        settingType: sp.settingType,
        allowedValuesJson: sp.allowedValuesJson,
        performanceImpact: sp.performanceImpact,
        visualImpact: sp.visualImpact,
        ruleVersion: sampleSettingsRuleVersion,
      },
    });
  }

  await prisma.settingRecommendationRule.deleteMany({
    where: { gameId: sampleGame.id, ruleVersion: sampleSettingsRuleVersion },
  });
  await prisma.settingRecommendationRule.createMany({
    data: [
      {
        gameId: sampleGame.id,
        conditionsJson: {
          settingKey: 'texture_quality',
          minVramGb: 8,
          preferences: ['quality', 'balanced'],
        },
        recommendedValue: 'High',
        rationale:
          'Sample 8 GB VRAM tier accommodates High textures cleanly without paging thrash.',
        evidenceBenchmarkIds: [],
        ruleVersion: sampleSettingsRuleVersion,
      },
      {
        gameId: sampleGame.id,
        conditionsJson: { settingKey: 'texture_quality', maxVramGb: 6 },
        recommendedValue: 'Medium',
        rationale: 'Conservative texture ceiling for <= 6 GB VRAM configurations.',
        evidenceBenchmarkIds: [],
        ruleVersion: sampleSettingsRuleVersion,
      },
      {
        gameId: sampleGame.id,
        conditionsJson: {
          settingKey: 'upscaling_mode',
          requiresDlss: true,
          preferences: ['balanced', 'performance'],
        },
        recommendedValue: 'DLSS Quality',
        rationale:
          'NVIDIA RTX hardware supports DLSS Quality reconstruction with minimal visual loss.',
        evidenceBenchmarkIds: [],
        ruleVersion: sampleSettingsRuleVersion,
      },
      {
        gameId: sampleGame.id,
        conditionsJson: { settingKey: 'upscaling_mode', deviceClasses: ['integrated'] },
        recommendedValue: 'FSR Quality',
        rationale: 'Integrated GPUs benefit from FSR Quality where DLSS is unavailable.',
        evidenceBenchmarkIds: [],
        ruleVersion: sampleSettingsRuleVersion,
      },
    ],
  });

  // 7. Provenance SourceRecords linking externalId + rawPayloadHash to normalized entityId
  const sourceRecordsToUpsert = [
    {
      entityType: 'LaptopConfiguration',
      entityId: legionConfig.id,
      externalId: 'SAMPLE-82Y90001US',
      rawPayloadJson: {
        exactModelCode: 'SAMPLE-82Y90001US',
        gpu: 'GeForce RTX 4060 Laptop GPU [Sample]',
        tgpW: 140,
        developmentSample: true,
      },
    },
    {
      entityType: 'LaptopConfiguration',
      entityId: legionConfigAlt.id,
      externalId: 'SAMPLE-82Y90002US',
      rawPayloadJson: {
        exactModelCode: 'SAMPLE-82Y90002US',
        gpu: 'GeForce RTX 4060 Laptop GPU [Sample]',
        tgpW: 115,
        developmentSample: true,
      },
    },
    {
      entityType: 'LaptopConfiguration',
      entityId: zephyrusConfig.id,
      externalId: 'SAMPLE-GA402XV-G14',
      rawPayloadJson: {
        exactModelCode: 'SAMPLE-GA402XV-G14',
        gpu: 'Radeon 780M Integrated [Sample]',
        developmentSample: true,
      },
    },
    {
      entityType: 'GPU',
      entityId: gpuRtx4060Desktop.id,
      externalId: 'nvidia-geforce-rtx-4060-desktop-sample',
      rawPayloadJson: {
        model: 'GeForce RTX 4060 Desktop GPU [Sample]',
        deviceClass: 'desktop',
        developmentSample: true,
      },
    },
    {
      entityType: 'Game',
      entityId: sampleGame.id,
      externalId: sampleGamePayload.slug,
      rawPayloadJson: sampleGamePayload,
    },
  ];

  for (const record of sourceRecordsToUpsert) {
    await prisma.sourceRecord.upsert({
      where: {
        dataSourceId_entityType_externalId: {
          dataSourceId: sampleSource.id,
          entityType: record.entityType,
          externalId: record.externalId,
        },
      },
      update: {
        entityId: record.entityId,
        sourceUrl: sampleSource.url,
        retrievedAt: sampleRetrievedAt,
        rawPayloadHash: sha256Json(record.rawPayloadJson),
        rawPayloadJson: record.rawPayloadJson,
      },
      create: {
        dataSourceId: sampleSource.id,
        entityType: record.entityType,
        entityId: record.entityId,
        externalId: record.externalId,
        sourceUrl: sampleSource.url,
        retrievedAt: sampleRetrievedAt,
        rawPayloadHash: sha256Json(record.rawPayloadJson),
        rawPayloadJson: record.rawPayloadJson,
      },
    });
  }

  // 8. Import audit record (records that zero benchmarks were fabricated)
  await prisma.importAuditLog.create({
    data: {
      dataSourceId: sampleSource.id,
      jobType: 'dev-sample-seed',
      status: 'completed',
      dryRun: false,
      recordsFetched: 11,
      recordsInserted: 0,
      recordsUpdated: 11,
      recordsSkipped: 0,
      errorSummary: null,
      startedAt,
      finishedAt: new Date(),
    },
  });

  return {
    dataSourceId: sampleSource.id,
    manufacturers: 2,
    laptopFamilies: 2,
    cpus: 2,
    gpus: 3,
    laptopConfigurations: 3,
    games: 1,
    settingProfiles: sampleSettingProfiles.length,
    gameBenchmarks: 0,
  };
}

const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  const prisma = new PrismaClient();
  runSeed(prisma)
    .then((summary) => {
      console.info('[seed] Development sample seed completed:', summary);
    })
    .catch((err) => {
      console.error('[seed] Failed:', err);
      process.exitCode = 1;
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
