-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('user', 'moderator', 'admin');

-- CreateEnum
CREATE TYPE "GpuDeviceClass" AS ENUM ('laptop', 'desktop', 'integrated');

-- CreateEnum
CREATE TYPE "RequirementType" AS ENUM ('minimum', 'recommended');

-- CreateEnum
CREATE TYPE "VerificationStatus" AS ENUM ('sample', 'unverified', 'pending', 'verified', 'rejected');

-- CreateEnum
CREATE TYPE "ModerationStatus" AS ENUM ('pending', 'approved', 'rejected');

-- CreateEnum
CREATE TYPE "EvaluationMethod" AS ENUM ('direct_benchmark', 'interpolation', 'model_estimate', 'unavailable');

-- CreateEnum
CREATE TYPE "ConfidenceLevel" AS ENUM ('high', 'medium', 'low', 'none');

-- CreateEnum
CREATE TYPE "SettingType" AS ENUM ('toggle', 'enum', 'numeric');

-- CreateEnum
CREATE TYPE "ImportStatus" AS ENUM ('started', 'completed', 'failed', 'dry_run');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'user',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DataSource" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "licenseNotes" TEXT NOT NULL,
    "retrievedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DataSource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SourceRecord" (
    "id" TEXT NOT NULL,
    "dataSourceId" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT,
    "externalId" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "retrievedAt" TIMESTAMP(3) NOT NULL,
    "rawPayloadHash" TEXT NOT NULL,
    "rawPayloadJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SourceRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ImportAuditLog" (
    "id" TEXT NOT NULL,
    "dataSourceId" TEXT NOT NULL,
    "jobType" TEXT NOT NULL,
    "status" "ImportStatus" NOT NULL,
    "dryRun" BOOLEAN NOT NULL DEFAULT false,
    "batchLimit" INTEGER,
    "checkpointCursor" TEXT,
    "recordsFetched" INTEGER NOT NULL DEFAULT 0,
    "recordsInserted" INTEGER NOT NULL DEFAULT 0,
    "recordsUpdated" INTEGER NOT NULL DEFAULT 0,
    "recordsSkipped" INTEGER NOT NULL DEFAULT 0,
    "errorSummary" TEXT,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),

    CONSTRAINT "ImportAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Manufacturer" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "normalizedName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Manufacturer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LaptopFamily" (
    "id" TEXT NOT NULL,
    "manufacturerId" TEXT NOT NULL,
    "series" TEXT NOT NULL,
    "modelFamily" TEXT NOT NULL,
    "normalizedKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LaptopFamily_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CPU" (
    "id" TEXT NOT NULL,
    "vendor" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "normalizedModelKey" TEXT NOT NULL,
    "cores" INTEGER NOT NULL,
    "threads" INTEGER NOT NULL,
    "baseClockMhz" INTEGER,
    "boostClockMhz" INTEGER,
    "benchmarkScore" INTEGER,
    "benchmarkSource" TEXT,
    "verificationStatus" "VerificationStatus" NOT NULL DEFAULT 'unverified',
    "sourceId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CPU_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GPU" (
    "id" TEXT NOT NULL,
    "vendor" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "deviceClass" "GpuDeviceClass" NOT NULL,
    "normalizedModelKey" TEXT NOT NULL,
    "vramGb" DOUBLE PRECISION NOT NULL,
    "architecture" TEXT,
    "tgpMinW" INTEGER,
    "tgpMaxW" INTEGER,
    "benchmarkScore" INTEGER,
    "benchmarkSource" TEXT,
    "verificationStatus" "VerificationStatus" NOT NULL DEFAULT 'unverified',
    "sourceId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GPU_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LaptopConfiguration" (
    "id" TEXT NOT NULL,
    "familyId" TEXT NOT NULL,
    "exactModelCode" TEXT NOT NULL,
    "cpuId" TEXT NOT NULL,
    "gpuId" TEXT NOT NULL,
    "ramGb" INTEGER NOT NULL,
    "ramType" TEXT,
    "storageGb" INTEGER NOT NULL,
    "displayResolution" TEXT NOT NULL,
    "refreshRateHz" INTEGER,
    "gpuTgpW" INTEGER,
    "region" TEXT,
    "verificationStatus" "VerificationStatus" NOT NULL DEFAULT 'unverified',
    "sourceId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LaptopConfiguration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Game" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "appId" INTEGER,
    "developer" TEXT,
    "publisher" TEXT,
    "releaseDate" TIMESTAMP(3),
    "genres" TEXT[],
    "coverUrl" TEXT,
    "sourceMetadata" JSONB,
    "verificationStatus" "VerificationStatus" NOT NULL DEFAULT 'unverified',
    "sourceId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Game_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GameRequirement" (
    "id" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "requirementType" "RequirementType" NOT NULL,
    "cpuText" TEXT NOT NULL,
    "gpuText" TEXT NOT NULL,
    "ramGb" INTEGER,
    "storageGb" INTEGER,
    "notes" TEXT,
    "sourceId" TEXT NOT NULL,
    "retrievedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GameRequirement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GameBenchmark" (
    "id" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "gpuId" TEXT NOT NULL,
    "cpuId" TEXT,
    "laptopConfigurationId" TEXT,
    "gameVersion" TEXT,
    "resolution" TEXT NOT NULL,
    "preset" TEXT NOT NULL,
    "settingsJson" JSONB,
    "upscaling" TEXT NOT NULL DEFAULT 'none',
    "frameGeneration" BOOLEAN NOT NULL DEFAULT false,
    "averageFps" DOUBLE PRECISION NOT NULL,
    "low1PercentFps" DOUBLE PRECISION,
    "sourceId" TEXT NOT NULL,
    "sampleCount" INTEGER NOT NULL DEFAULT 1,
    "observedAt" TIMESTAMP(3) NOT NULL,
    "verificationStatus" "VerificationStatus" NOT NULL DEFAULT 'unverified',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GameBenchmark_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GameSettingProfile" (
    "id" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "gameVersion" TEXT,
    "settingKey" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "settingType" "SettingType" NOT NULL,
    "allowedValuesJson" JSONB NOT NULL,
    "performanceImpact" TEXT NOT NULL,
    "visualImpact" TEXT NOT NULL,
    "ruleVersion" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GameSettingProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SettingRecommendationRule" (
    "id" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "conditionsJson" JSONB NOT NULL,
    "recommendedValue" TEXT NOT NULL,
    "rationale" TEXT NOT NULL,
    "evidenceBenchmarkIds" TEXT[],
    "ruleVersion" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SettingRecommendationRule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CompatibilityEvaluation" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "laptopConfigurationId" TEXT,
    "customSpecsJson" JSONB,
    "gameId" TEXT NOT NULL,
    "resolution" TEXT NOT NULL,
    "targetFps" INTEGER NOT NULL,
    "resultJson" JSONB NOT NULL,
    "method" "EvaluationMethod" NOT NULL,
    "confidence" "ConfidenceLevel" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CompatibilityEvaluation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserHardwareProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "laptopConfigurationId" TEXT,
    "customSpecsJson" JSONB,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserHardwareProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunityBenchmarkReport" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "cpuId" TEXT NOT NULL,
    "gpuId" TEXT NOT NULL,
    "ramGb" INTEGER NOT NULL,
    "gpuTgpW" INTEGER,
    "resolution" TEXT NOT NULL,
    "preset" TEXT NOT NULL,
    "settingsJson" JSONB,
    "upscaling" TEXT NOT NULL DEFAULT 'none',
    "averageFps" DOUBLE PRECISION NOT NULL,
    "low1PercentFps" DOUBLE PRECISION,
    "proofUrl" TEXT,
    "moderationStatus" "ModerationStatus" NOT NULL DEFAULT 'pending',
    "moderationNotes" TEXT,
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CommunityBenchmarkReport_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE UNIQUE INDEX "DataSource_name_key" ON "DataSource"("name");

-- CreateIndex
CREATE INDEX "SourceRecord_dataSourceId_idx" ON "SourceRecord"("dataSourceId");

-- CreateIndex
CREATE INDEX "SourceRecord_entityType_entityId_idx" ON "SourceRecord"("entityType", "entityId");

-- CreateIndex
CREATE INDEX "SourceRecord_rawPayloadHash_idx" ON "SourceRecord"("rawPayloadHash");

-- CreateIndex
CREATE UNIQUE INDEX "SourceRecord_dataSourceId_entityType_externalId_key" ON "SourceRecord"("dataSourceId", "entityType", "externalId");

-- CreateIndex
CREATE INDEX "ImportAuditLog_dataSourceId_startedAt_idx" ON "ImportAuditLog"("dataSourceId", "startedAt");

-- CreateIndex
CREATE INDEX "ImportAuditLog_status_idx" ON "ImportAuditLog"("status");

-- CreateIndex
CREATE UNIQUE INDEX "Manufacturer_name_key" ON "Manufacturer"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Manufacturer_normalizedName_key" ON "Manufacturer"("normalizedName");

-- CreateIndex
CREATE UNIQUE INDEX "LaptopFamily_normalizedKey_key" ON "LaptopFamily"("normalizedKey");

-- CreateIndex
CREATE INDEX "LaptopFamily_manufacturerId_idx" ON "LaptopFamily"("manufacturerId");

-- CreateIndex
CREATE UNIQUE INDEX "LaptopFamily_manufacturerId_series_modelFamily_key" ON "LaptopFamily"("manufacturerId", "series", "modelFamily");

-- CreateIndex
CREATE UNIQUE INDEX "CPU_normalizedModelKey_key" ON "CPU"("normalizedModelKey");

-- CreateIndex
CREATE INDEX "CPU_vendor_model_idx" ON "CPU"("vendor", "model");

-- CreateIndex
CREATE INDEX "CPU_sourceId_idx" ON "CPU"("sourceId");

-- CreateIndex
CREATE INDEX "GPU_deviceClass_idx" ON "GPU"("deviceClass");

-- CreateIndex
CREATE INDEX "GPU_vendor_model_idx" ON "GPU"("vendor", "model");

-- CreateIndex
CREATE INDEX "GPU_sourceId_idx" ON "GPU"("sourceId");

-- CreateIndex
CREATE UNIQUE INDEX "GPU_normalizedModelKey_deviceClass_key" ON "GPU"("normalizedModelKey", "deviceClass");

-- CreateIndex
CREATE UNIQUE INDEX "LaptopConfiguration_exactModelCode_key" ON "LaptopConfiguration"("exactModelCode");

-- CreateIndex
CREATE INDEX "LaptopConfiguration_familyId_idx" ON "LaptopConfiguration"("familyId");

-- CreateIndex
CREATE INDEX "LaptopConfiguration_cpuId_idx" ON "LaptopConfiguration"("cpuId");

-- CreateIndex
CREATE INDEX "LaptopConfiguration_gpuId_idx" ON "LaptopConfiguration"("gpuId");

-- CreateIndex
CREATE INDEX "LaptopConfiguration_verificationStatus_idx" ON "LaptopConfiguration"("verificationStatus");

-- CreateIndex
CREATE INDEX "LaptopConfiguration_sourceId_idx" ON "LaptopConfiguration"("sourceId");

-- CreateIndex
CREATE UNIQUE INDEX "Game_slug_key" ON "Game"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Game_appId_key" ON "Game"("appId");

-- CreateIndex
CREATE INDEX "Game_title_idx" ON "Game"("title");

-- CreateIndex
CREATE INDEX "Game_verificationStatus_idx" ON "Game"("verificationStatus");

-- CreateIndex
CREATE INDEX "Game_sourceId_idx" ON "Game"("sourceId");

-- CreateIndex
CREATE INDEX "GameRequirement_gameId_idx" ON "GameRequirement"("gameId");

-- CreateIndex
CREATE INDEX "GameRequirement_sourceId_idx" ON "GameRequirement"("sourceId");

-- CreateIndex
CREATE UNIQUE INDEX "GameRequirement_gameId_requirementType_key" ON "GameRequirement"("gameId", "requirementType");

-- CreateIndex
CREATE INDEX "GameBenchmark_gameId_gpuId_resolution_preset_idx" ON "GameBenchmark"("gameId", "gpuId", "resolution", "preset");

-- CreateIndex
CREATE INDEX "GameBenchmark_laptopConfigurationId_gameId_idx" ON "GameBenchmark"("laptopConfigurationId", "gameId");

-- CreateIndex
CREATE INDEX "GameBenchmark_gpuId_resolution_idx" ON "GameBenchmark"("gpuId", "resolution");

-- CreateIndex
CREATE INDEX "GameBenchmark_cpuId_idx" ON "GameBenchmark"("cpuId");

-- CreateIndex
CREATE INDEX "GameBenchmark_sourceId_idx" ON "GameBenchmark"("sourceId");

-- CreateIndex
CREATE INDEX "GameBenchmark_verificationStatus_idx" ON "GameBenchmark"("verificationStatus");

-- CreateIndex
CREATE INDEX "GameSettingProfile_gameId_idx" ON "GameSettingProfile"("gameId");

-- CreateIndex
CREATE UNIQUE INDEX "GameSettingProfile_gameId_settingKey_ruleVersion_key" ON "GameSettingProfile"("gameId", "settingKey", "ruleVersion");

-- CreateIndex
CREATE INDEX "SettingRecommendationRule_gameId_ruleVersion_idx" ON "SettingRecommendationRule"("gameId", "ruleVersion");

-- CreateIndex
CREATE INDEX "CompatibilityEvaluation_userId_idx" ON "CompatibilityEvaluation"("userId");

-- CreateIndex
CREATE INDEX "CompatibilityEvaluation_laptopConfigurationId_idx" ON "CompatibilityEvaluation"("laptopConfigurationId");

-- CreateIndex
CREATE INDEX "CompatibilityEvaluation_gameId_idx" ON "CompatibilityEvaluation"("gameId");

-- CreateIndex
CREATE INDEX "CompatibilityEvaluation_createdAt_idx" ON "CompatibilityEvaluation"("createdAt");

-- CreateIndex
CREATE INDEX "UserHardwareProfile_userId_idx" ON "UserHardwareProfile"("userId");

-- CreateIndex
CREATE INDEX "UserHardwareProfile_laptopConfigurationId_idx" ON "UserHardwareProfile"("laptopConfigurationId");

-- CreateIndex
CREATE INDEX "CommunityBenchmarkReport_moderationStatus_createdAt_idx" ON "CommunityBenchmarkReport"("moderationStatus", "createdAt");

-- CreateIndex
CREATE INDEX "CommunityBenchmarkReport_gameId_gpuId_resolution_idx" ON "CommunityBenchmarkReport"("gameId", "gpuId", "resolution");

-- CreateIndex
CREATE INDEX "CommunityBenchmarkReport_userId_idx" ON "CommunityBenchmarkReport"("userId");

-- CreateIndex
CREATE INDEX "CommunityBenchmarkReport_cpuId_idx" ON "CommunityBenchmarkReport"("cpuId");

-- CreateIndex
CREATE INDEX "CommunityBenchmarkReport_gpuId_idx" ON "CommunityBenchmarkReport"("gpuId");

-- AddForeignKey
ALTER TABLE "SourceRecord" ADD CONSTRAINT "SourceRecord_dataSourceId_fkey" FOREIGN KEY ("dataSourceId") REFERENCES "DataSource"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ImportAuditLog" ADD CONSTRAINT "ImportAuditLog_dataSourceId_fkey" FOREIGN KEY ("dataSourceId") REFERENCES "DataSource"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LaptopFamily" ADD CONSTRAINT "LaptopFamily_manufacturerId_fkey" FOREIGN KEY ("manufacturerId") REFERENCES "Manufacturer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CPU" ADD CONSTRAINT "CPU_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "DataSource"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GPU" ADD CONSTRAINT "GPU_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "DataSource"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LaptopConfiguration" ADD CONSTRAINT "LaptopConfiguration_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "LaptopFamily"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LaptopConfiguration" ADD CONSTRAINT "LaptopConfiguration_cpuId_fkey" FOREIGN KEY ("cpuId") REFERENCES "CPU"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LaptopConfiguration" ADD CONSTRAINT "LaptopConfiguration_gpuId_fkey" FOREIGN KEY ("gpuId") REFERENCES "GPU"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LaptopConfiguration" ADD CONSTRAINT "LaptopConfiguration_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "DataSource"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Game" ADD CONSTRAINT "Game_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "DataSource"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameRequirement" ADD CONSTRAINT "GameRequirement_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameRequirement" ADD CONSTRAINT "GameRequirement_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "DataSource"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameBenchmark" ADD CONSTRAINT "GameBenchmark_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameBenchmark" ADD CONSTRAINT "GameBenchmark_gpuId_fkey" FOREIGN KEY ("gpuId") REFERENCES "GPU"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameBenchmark" ADD CONSTRAINT "GameBenchmark_cpuId_fkey" FOREIGN KEY ("cpuId") REFERENCES "CPU"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameBenchmark" ADD CONSTRAINT "GameBenchmark_laptopConfigurationId_fkey" FOREIGN KEY ("laptopConfigurationId") REFERENCES "LaptopConfiguration"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameBenchmark" ADD CONSTRAINT "GameBenchmark_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "DataSource"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameSettingProfile" ADD CONSTRAINT "GameSettingProfile_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SettingRecommendationRule" ADD CONSTRAINT "SettingRecommendationRule_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompatibilityEvaluation" ADD CONSTRAINT "CompatibilityEvaluation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompatibilityEvaluation" ADD CONSTRAINT "CompatibilityEvaluation_laptopConfigurationId_fkey" FOREIGN KEY ("laptopConfigurationId") REFERENCES "LaptopConfiguration"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompatibilityEvaluation" ADD CONSTRAINT "CompatibilityEvaluation_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserHardwareProfile" ADD CONSTRAINT "UserHardwareProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserHardwareProfile" ADD CONSTRAINT "UserHardwareProfile_laptopConfigurationId_fkey" FOREIGN KEY ("laptopConfigurationId") REFERENCES "LaptopConfiguration"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityBenchmarkReport" ADD CONSTRAINT "CommunityBenchmarkReport_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityBenchmarkReport" ADD CONSTRAINT "CommunityBenchmarkReport_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityBenchmarkReport" ADD CONSTRAINT "CommunityBenchmarkReport_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityBenchmarkReport" ADD CONSTRAINT "CommunityBenchmarkReport_cpuId_fkey" FOREIGN KEY ("cpuId") REFERENCES "CPU"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityBenchmarkReport" ADD CONSTRAINT "CommunityBenchmarkReport_gpuId_fkey" FOREIGN KEY ("gpuId") REFERENCES "GPU"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- CheckConstraints
ALTER TABLE "CPU"
  ADD CONSTRAINT "CPU_cores_positive" CHECK ("cores" > 0),
  ADD CONSTRAINT "CPU_threads_gte_cores" CHECK ("threads" >= "cores"),
  ADD CONSTRAINT "CPU_clocks_valid" CHECK (
    ("baseClockMhz" IS NULL OR "baseClockMhz" > 0)
    AND ("boostClockMhz" IS NULL OR "boostClockMhz" >= COALESCE("baseClockMhz", 1))
  );

ALTER TABLE "GPU"
  ADD CONSTRAINT "GPU_vram_non_negative" CHECK ("vramGb" >= 0),
  ADD CONSTRAINT "GPU_tgp_range_valid" CHECK (
    ("tgpMinW" IS NULL OR "tgpMinW" > 0)
    AND ("tgpMaxW" IS NULL OR "tgpMaxW" >= COALESCE("tgpMinW", 1))
  );

ALTER TABLE "LaptopConfiguration"
  ADD CONSTRAINT "LaptopConfiguration_specs_positive" CHECK (
    "ramGb" > 0
    AND "storageGb" > 0
    AND ("refreshRateHz" IS NULL OR "refreshRateHz" > 0)
    AND ("gpuTgpW" IS NULL OR "gpuTgpW" > 0)
  );

ALTER TABLE "GameRequirement"
  ADD CONSTRAINT "GameRequirement_specs_positive" CHECK (
    ("ramGb" IS NULL OR "ramGb" > 0)
    AND ("storageGb" IS NULL OR "storageGb" > 0)
  );

ALTER TABLE "GameBenchmark"
  ADD CONSTRAINT "GameBenchmark_fps_and_samples_valid" CHECK (
    "averageFps" > 0
    AND ("low1PercentFps" IS NULL OR ("low1PercentFps" > 0 AND "low1PercentFps" <= "averageFps"))
    AND "sampleCount" >= 1
  );

ALTER TABLE "CompatibilityEvaluation"
  ADD CONSTRAINT "CompatibilityEvaluation_targetFps_positive" CHECK ("targetFps" > 0);

ALTER TABLE "CommunityBenchmarkReport"
  ADD CONSTRAINT "CommunityBenchmarkReport_values_valid" CHECK (
    "ramGb" > 0
    AND ("gpuTgpW" IS NULL OR "gpuTgpW" > 0)
    AND "averageFps" > 0
    AND ("low1PercentFps" IS NULL OR ("low1PercentFps" > 0 AND "low1PercentFps" <= "averageFps"))
  );

ALTER TABLE "ImportAuditLog"
  ADD CONSTRAINT "ImportAuditLog_counts_non_negative" CHECK (
    "recordsFetched" >= 0
    AND "recordsInserted" >= 0
    AND "recordsUpdated" >= 0
    AND "recordsSkipped" >= 0
  );
