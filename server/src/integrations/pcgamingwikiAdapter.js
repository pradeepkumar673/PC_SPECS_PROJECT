import { z } from 'zod';
import {
  computePayloadHash,
  createDisabledProviderResult,
  createUnavailableProviderResult,
} from './providerBase.js';
import { ProviderPayloadError } from './httpClient.js';

export const PCGW_SOURCE_META = {
  name: 'PCGAMINGWIKI_CARGO_API',
  url: 'https://www.pcgamingwiki.com/w/api.php',
  licenseNotes:
    'CC BY-NC-SA 4.0 (Attribution-NonCommercial-ShareAlike). Disabled unless ENABLE_PCGW_ADAPTER=true and PCGW_NONCOMMERCIAL_ACK=true are explicitly configured.',
};

const cargoQuerySchema = z.object({
  cargoquery: z.array(
    z.object({
      title: z
        .object({
          'Page name': z.string().optional(),
          'Steam AppID': z.string().optional(),
          Developers: z.string().optional(),
          Publishers: z.string().optional(),
        })
        .passthrough(),
    })
  ),
});

export function createPcgamingWikiAdapter({
  httpClient,
  enabled = false,
  nonCommercialAcknowledged = false,
  clock = () => new Date(),
} = {}) {
  async function fetchBySteamAppId(steamAppId) {
    if (!enabled) {
      return createDisabledProviderResult(
        PCGW_SOURCE_META.name,
        'PCGamingWiki adapter is disabled by default (ENABLE_PCGW_ADAPTER=false).'
      );
    }

    if (!nonCommercialAcknowledged) {
      return createDisabledProviderResult(
        PCGW_SOURCE_META.name,
        'PCGamingWiki content is CC BY-NC-SA 4.0; set PCGW_NONCOMMERCIAL_ACK=true only after reviewing non-commercial & share-alike terms.'
      );
    }

    const numericAppId = Number(steamAppId);
    if (!Number.isInteger(numericAppId) || numericAppId <= 0) {
      return createUnavailableProviderResult(
        PCGW_SOURCE_META.name,
        new ProviderPayloadError(`Invalid Steam AppID for PCGamingWiki lookup: ${steamAppId}`)
      );
    }

    const params = new URLSearchParams({
      action: 'cargoquery',
      format: 'json',
      tables: 'Infobox_game',
      fields:
        'Infobox_game._pageName=Page name,Infobox_game.Steam_AppID=Steam AppID,Infobox_game.Developers=Developers,Infobox_game.Publishers=Publishers',
      where: `Infobox_game.Steam_AppID HOLDS '${numericAppId}'`,
      limit: '1',
    });

    const requestUrl = `${PCGW_SOURCE_META.url}?${params.toString()}`;

    let rawJson;
    try {
      rawJson = await httpClient.requestJson(requestUrl);
    } catch (err) {
      return createUnavailableProviderResult(PCGW_SOURCE_META.name, err);
    }

    const parsed = cargoQuerySchema.safeParse(rawJson);
    if (!parsed.success) {
      return createUnavailableProviderResult(
        PCGW_SOURCE_META.name,
        new ProviderPayloadError('Malformed PCGamingWiki cargoquery response')
      );
    }

    const firstRow = parsed.data.cargoquery[0]?.title;
    if (!firstRow) {
      return {
        status: 'not_found',
        provider: PCGW_SOURCE_META.name,
        externalId: String(numericAppId),
        data: null,
      };
    }

    const retrievedAt = clock();
    const pageName = firstRow['Page name'] || `App_${numericAppId}`;

    return {
      status: 'ok',
      provider: PCGW_SOURCE_META.name,
      source: {
        ...PCGW_SOURCE_META,
        sourceUrl: `https://www.pcgamingwiki.com/wiki/${encodeURIComponent(pageName.replace(/ /g, '_'))}`,
        externalId: String(numericAppId),
        retrievedAt,
        rawPayloadHash: computePayloadHash(firstRow),
        rawPayloadJson: firstRow,
      },
      data: {
        pageName,
        steamAppId: numericAppId,
        developers: firstRow.Developers || null,
        publishers: firstRow.Publishers || null,
      },
    };
  }

  return {
    provider: PCGW_SOURCE_META.name,
    fetchBySteamAppId,
  };
}
