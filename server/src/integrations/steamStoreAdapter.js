import { z } from 'zod';
import {
  computePayloadHash,
  createDisabledProviderResult,
  createUnavailableProviderResult,
  normalizeSlug,
} from './providerBase.js';
import { ProviderPayloadError } from './httpClient.js';

export const STEAM_SOURCE_META = {
  name: 'STEAM_STORE_APPDETAILS',
  url: 'https://store.steampowered.com/api/appdetails',
  licenseNotes:
    'Steam Storefront appdetails API (unauthenticated storefront endpoint). Store metadata and official PC requirements only; cache locally, respect rate limits (~200 req/5 min), and never infer FPS from requirements.',
};

const steamReqObjectSchema = z
  .object({
    minimum: z.string().optional(),
    recommended: z.string().optional(),
  })
  .passthrough();

const steamAppDataSchema = z
  .object({
    type: z.string().optional(),
    name: z.string().min(1),
    steam_appid: z.number().int().positive(),
    developers: z.array(z.string()).optional(),
    publishers: z.array(z.string()).optional(),
    header_image: z.string().url().optional(),
    release_date: z
      .object({
        coming_soon: z.boolean().optional(),
        date: z.string().optional(),
      })
      .optional(),
    genres: z
      .array(
        z.object({
          id: z.union([z.string(), z.number()]).optional(),
          description: z.string(),
        })
      )
      .optional(),
    pc_requirements: z.union([steamReqObjectSchema, z.array(z.unknown())]).optional(),
  })
  .passthrough();

/**
 * Strips Steam HTML markup into normalized plain lines without fabricating missing fields.
 */
export function stripSteamHtml(htmlText) {
  if (!htmlText || typeof htmlText !== 'string') return '';
  return htmlText
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&reg;/gi, '')
    .replace(/&trade;/gi, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s+/g, '\n')
    .trim();
}

/**
 * Parses plain requirement lines into official text fields.
 * Unknown numeric specs stay null; official requirements are NEVER converted to FPS.
 */
export function parseSteamRequirementHtml(rawHtml) {
  const plainText = stripSteamHtml(rawHtml);
  if (!plainText) return null;

  const lines = plainText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  let cpuText = null;
  let gpuText = null;
  let ramGb = null;
  let storageGb = null;
  const noteLines = [];

  for (const line of lines) {
    const processorMatch = line.match(/^processor:\s*(.+)$/i);
    if (processorMatch) {
      cpuText = processorMatch[1].trim();
      continue;
    }

    const graphicsMatch = line.match(/^(graphics|video card):\s*(.+)$/i);
    if (graphicsMatch) {
      gpuText = graphicsMatch[2].trim();
      continue;
    }

    const memoryMatch = line.match(/^memory:\s*(\d+)\s*gb/i);
    if (memoryMatch) {
      ramGb = Number(memoryMatch[1]);
      continue;
    }

    const storageMatch = line.match(/^(storage|hard drive|disk space):\s*(\d+)\s*(gb|tb)/i);
    if (storageMatch) {
      const amount = Number(storageMatch[2]);
      storageGb = storageMatch[3].toLowerCase() === 'tb' ? amount * 1024 : amount;
      continue;
    }

    noteLines.push(line);
  }

  if (!cpuText && !gpuText) {
    return null;
  }

  return {
    cpuText: cpuText || 'Not specified by publisher',
    gpuText: gpuText || 'Not specified by publisher',
    ramGb,
    storageGb,
    notes: noteLines.length > 0 ? noteLines.join(' | ') : null,
  };
}

function parseReleaseDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const parsed = new Date(dateStr);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function createSteamStoreAdapter({
  httpClient,
  enabled = true,
  clock = () => new Date(),
} = {}) {
  async function fetchGameByAppId(appId) {
    if (!enabled) {
      return createDisabledProviderResult(
        STEAM_SOURCE_META.name,
        'Steam Store adapter is disabled via ENABLE_STEAM_ADAPTER=false.'
      );
    }

    const numericAppId = Number(appId);
    if (!Number.isInteger(numericAppId) || numericAppId <= 0) {
      return createUnavailableProviderResult(
        STEAM_SOURCE_META.name,
        new ProviderPayloadError(`Invalid Steam appId: ${appId}`)
      );
    }

    const requestUrl = `${STEAM_SOURCE_META.url}?appids=${numericAppId}&l=english`;

    let rawJson;
    try {
      rawJson = await httpClient.requestJson(requestUrl);
    } catch (err) {
      return createUnavailableProviderResult(STEAM_SOURCE_META.name, err);
    }

    const entry = rawJson?.[String(numericAppId)];
    if (!entry || typeof entry !== 'object') {
      return createUnavailableProviderResult(
        STEAM_SOURCE_META.name,
        new ProviderPayloadError(`Missing Steam appdetails envelope for appId ${numericAppId}`)
      );
    }

    if (entry.success !== true || !entry.data) {
      return {
        status: 'not_found',
        provider: STEAM_SOURCE_META.name,
        externalId: String(numericAppId),
        data: null,
      };
    }

    const parsedData = steamAppDataSchema.safeParse(entry.data);
    if (!parsedData.success) {
      return createUnavailableProviderResult(
        STEAM_SOURCE_META.name,
        new ProviderPayloadError(
          `Malformed Steam appdetails payload for appId ${numericAppId}: ${parsedData.error.issues[0]?.message || 'schema error'}`
        )
      );
    }

    const appData = parsedData.data;
    const retrievedAt = clock();
    const pcReqs = Array.isArray(appData.pc_requirements) ? {} : appData.pc_requirements || {};
    const minimumReq = parseSteamRequirementHtml(pcReqs.minimum);
    const recommendedReq = parseSteamRequirementHtml(pcReqs.recommended);

    const requirements = [];
    if (minimumReq) requirements.push({ requirementType: 'minimum', ...minimumReq });
    if (recommendedReq) requirements.push({ requirementType: 'recommended', ...recommendedReq });

    return {
      status: 'ok',
      provider: STEAM_SOURCE_META.name,
      source: {
        ...STEAM_SOURCE_META,
        sourceUrl: `https://store.steampowered.com/app/${numericAppId}/`,
        externalId: String(numericAppId),
        retrievedAt,
        rawPayloadHash: computePayloadHash(entry.data),
        rawPayloadJson: entry.data,
      },
      data: {
        title: appData.name.trim(),
        slug: `${normalizeSlug(appData.name)}-${numericAppId}`,
        appId: numericAppId,
        developer: appData.developers?.[0] || null,
        publisher: appData.publishers?.[0] || null,
        releaseDate: parseReleaseDate(appData.release_date?.date),
        genres: (appData.genres || []).map((g) => g.description).filter(Boolean),
        coverUrl: appData.header_image || null,
        sourceMetadata: {
          steamType: appData.type || null,
          releaseDateRaw: appData.release_date?.date || null,
          comingSoon: Boolean(appData.release_date?.coming_soon),
        },
        verificationStatus: 'verified',
        requirements,
      },
    };
  }

  return {
    provider: STEAM_SOURCE_META.name,
    fetchGameByAppId,
  };
}
