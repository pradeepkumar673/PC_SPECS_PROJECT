import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';
import { createHttpClient } from '../integrations/httpClient.js';
import { createSteamStoreAdapter } from '../integrations/steamStoreAdapter.js';
import { parseCsv } from '../integrations/csv.js';
import { importManualDataset, importSteamGames } from '../integrations/importPipeline.js';
import { curateRecord } from '../integrations/curation.js';

function parseCliArgs(argv) {
  const [command, ...rest] = argv;
  const flags = {};
  for (const token of rest) {
    if (!token.startsWith('--')) continue;
    const eqIndex = token.indexOf('=');
    if (eqIndex === -1) {
      flags[token.slice(2)] = true;
    } else {
      flags[token.slice(2, eqIndex)] = token.slice(eqIndex + 1);
    }
  }
  return { command, flags };
}

async function readRecordsFromFile(filePath) {
  const absolutePath = path.resolve(process.cwd(), filePath);
  const raw = await fs.readFile(absolutePath, 'utf8');
  if (absolutePath.toLowerCase().endsWith('.csv')) {
    return parseCsv(raw);
  }
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error('Manual JSON import file must contain a top-level array of records.');
  }
  return parsed;
}

async function main() {
  const { command, flags } = parseCliArgs(process.argv.slice(2));
  const prisma = new PrismaClient();

  try {
    if (command === 'steam') {
      const appIds = String(flags.appids || '')
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean);
      if (appIds.length === 0) {
        throw new Error('Provide --appids=730,1245620');
      }
      const rateLimitMs = Number(process.env.STEAM_RATE_LIMIT_MS || 1600);
      const httpClient = createHttpClient({
        minIntervalMs: Number.isFinite(rateLimitMs) ? rateLimitMs : 1600,
        userAgent: process.env.IMPORT_USER_AGENT || undefined,
      });
      const adapter = createSteamStoreAdapter({
        httpClient,
        enabled: process.env.ENABLE_STEAM_ADAPTER !== 'false',
      });
      const summary = await importSteamGames({
        prisma,
        adapter,
        appIds,
        dryRun: Boolean(flags['dry-run']),
        limit: flags.limit ? Number(flags.limit) : null,
        checkpointPath: flags.checkpoint || null,
        resume: Boolean(flags.resume),
      });
      console.info(JSON.stringify(summary, null, 2));
      return;
    }

    if (command === 'manual') {
      if (!flags.kind || !flags.file) {
        throw new Error('Provide --kind=cpus|gpus|laptops|benchmarks and --file=path/to/file');
      }
      const records = await readRecordsFromFile(flags.file);
      const summary = await importManualDataset({
        prisma,
        kind: flags.kind,
        records,
        dryRun: Boolean(flags['dry-run']),
        limit: flags.limit ? Number(flags.limit) : null,
        checkpointPath: flags.checkpoint || null,
        resume: Boolean(flags.resume),
      });
      console.info(JSON.stringify(summary, null, 2));
      return;
    }

    if (command === 'curate') {
      if (!flags.entity || !flags.id) {
        throw new Error(
          'Provide --entity=CPU|GPU|LaptopConfiguration|Game|GameBenchmark --id=... [--status=...] [--set=JSON]'
        );
      }
      const updates = flags.set ? JSON.parse(flags.set) : {};
      const updated = await curateRecord({
        prisma,
        actor: { id: 'local-cli-admin', role: 'admin' },
        entityType: flags.entity,
        entityId: flags.id,
        updates,
        verificationStatus: flags.status,
      });
      console.info(JSON.stringify(updated, null, 2));
      return;
    }

    throw new Error('Unknown command. Use: steam | manual | curate');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('[importData] Failed:', err.message);
  process.exitCode = 1;
});
