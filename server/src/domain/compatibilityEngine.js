export const COMPATIBILITY_RULE_VERSION = '1.0.0-deterministic';

export const COMPATIBILITY_CATEGORIES = {
  below_minimum: 'Below minimum',
  minimum_level: 'Minimum-level',
  meets_recommended: 'Meets recommended',
  insufficient_data: 'Insufficient data',
};

const COMPONENT_PRIORITY = {
  below_minimum: 0,
  unknown: 1,
  meets_minimum: 2,
  meets_recommended: 3,
};

/**
 * Computes pixel load relative to 1920x1080 (Full HD) so the UI can transparently
 * explain how resolution alters GPU demand without predicting FPS from requirements.
 */
export function describeResolutionLoad(resolution = '1920x1080') {
  const match =
    typeof resolution === 'string' ? resolution.trim().match(/^(\d{3,4})x(\d{3,4})$/) : null;
  if (!match) {
    return {
      resolution: String(resolution || 'unknown'),
      pixels: null,
      relativeTo1080p: null,
      note: 'Resolution load could not be normalized cleanly; official system requirements do not specify tested resolution or frame rate.',
    };
  }

  const width = Number(match[1]);
  const height = Number(match[2]);
  const pixels = width * height;
  const fhdPixels = 1920 * 1080;
  const ratio = Number((pixels / fhdPixels).toFixed(2));

  let note =
    '1920x1080 (1.0x pixel baseline). Official vendor requirements still do not establish a guaranteed FPS at this resolution.';
  if (ratio > 1.05) {
    note = `${resolution} renders ${ratio}x as many pixels as 1920x1080, significantly increasing GPU and VRAM load. Meeting official requirements does not guarantee ${resolution} target FPS.`;
  } else if (ratio < 0.95) {
    note = `${resolution} renders ${ratio}x the pixels of 1920x1080, reducing GPU pixel load relative to Full HD, though CPU and memory requirements remain unchanged.`;
  }

  return {
    resolution,
    pixels,
    relativeTo1080p: ratio,
    note,
  };
}

/**
 * Conservatively parses ONLY explicit, unambiguous resource baselines from requirement text.
 * Never attempts fragile regex ranking across GPU/CPU brand model names.
 */
export function extractExplicitRequirementCues(req) {
  if (!req) return { minCores: null, minVramGb: null };

  const cpuText = String(req.cpuText || '');
  const gpuText = String(req.gpuText || '');

  // Match explicit core counts like "6-core", "8 core", "Sample 6-core x86_64 CPU"
  const coreMatch = cpuText.match(/\b(\d{1,2})\s*[-\s]?cores?\b/i);
  const minCores = coreMatch ? Number(coreMatch[1]) : null;

  // Match explicit VRAM amounts like "6 GB VRAM", "8GB Video Memory", "4 GB GDDR6"
  const vramMatch = gpuText.match(
    /\b(\d+(?:\.\d+)?)\s*GB\s*(?:of\s*)?(?:vram|video\s*(?:memory|ram)|gpu\s*ram|gddr\d*)\b/i
  );
  const minVramGb = vramMatch ? Number(vramMatch[1]) : null;

  return {
    minCores: Number.isFinite(minCores) && minCores > 0 ? minCores : null,
    minVramGb: Number.isFinite(minVramGb) && minVramGb > 0 ? minVramGb : null,
  };
}

/**
 * Normalizes either an exact LaptopConfiguration record or manual customSpecsJson
 * into a single deterministic domain shape while preserving uncertainty flags.
 */
export function normalizeHardwareForEvaluation(hardwareInput) {
  if (!hardwareInput || typeof hardwareInput !== 'object') {
    return null;
  }

  if (hardwareInput.laptopConfiguration) {
    const cfg = hardwareInput.laptopConfiguration;
    return {
      sourceType: 'exact_laptop_sku',
      laptopConfigurationId: cfg.id,
      exactModelCode: cfg.exactModelCode,
      familyName: cfg.family
        ? `${cfg.family.manufacturer?.name || ''} ${cfg.family.series || ''} ${cfg.family.modelFamily || ''}`.trim()
        : null,
      verificationStatus: cfg.verificationStatus || 'unverified',
      deviceClass: cfg.gpu?.deviceClass || 'laptop',
      cpu: {
        id: cfg.cpu?.id || null,
        label: cfg.cpu ? `${cfg.cpu.vendor} ${cfg.cpu.model}`.trim() : null,
        cores: cfg.cpu?.cores ?? null,
        threads: cfg.cpu?.threads ?? null,
        benchmarkScore: cfg.cpu?.benchmarkScore ?? null,
        benchmarkSource: cfg.cpu?.benchmarkSource ?? null,
        verificationStatus: cfg.cpu?.verificationStatus || 'unverified',
      },
      gpu: {
        id: cfg.gpu?.id || null,
        label: cfg.gpu ? `${cfg.gpu.vendor} ${cfg.gpu.model}`.trim() : null,
        deviceClass: cfg.gpu?.deviceClass || 'laptop',
        vramGb: cfg.gpu?.vramGb ?? null,
        benchmarkScore: cfg.gpu?.benchmarkScore ?? null,
        benchmarkSource: cfg.gpu?.benchmarkSource ?? null,
        verificationStatus: cfg.gpu?.verificationStatus || 'unverified',
      },
      ramGb: cfg.ramGb ?? null,
      storageGb: cfg.storageGb ?? null,
      gpuTgpW: cfg.gpuTgpW ?? null,
      displayResolution: cfg.displayResolution || null,
    };
  }

  const custom = hardwareInput.customSpecs || hardwareInput.customSpecsJson || hardwareInput;
  const catalogCpu = hardwareInput.catalogCpu || null;
  const catalogGpu = hardwareInput.catalogGpu || null;

  return {
    sourceType: 'manual',
    laptopConfigurationId: null,
    exactModelCode: null,
    familyName: null,
    verificationStatus: 'unverified',
    deviceClass: catalogGpu?.deviceClass || custom.deviceClass || 'laptop',
    cpu: {
      id: catalogCpu?.id || custom.cpuId || null,
      label: catalogCpu
        ? `${catalogCpu.vendor} ${catalogCpu.model}`.trim()
        : custom.cpuLabel || null,
      cores: catalogCpu?.cores ?? null,
      threads: catalogCpu?.threads ?? null,
      benchmarkScore: catalogCpu?.benchmarkScore ?? null,
      benchmarkSource: catalogCpu?.benchmarkSource ?? null,
      verificationStatus: catalogCpu?.verificationStatus || 'unverified',
    },
    gpu: {
      id: catalogGpu?.id || custom.gpuId || null,
      label: catalogGpu
        ? `${catalogGpu.vendor} ${catalogGpu.model}`.trim()
        : custom.gpuLabel || null,
      deviceClass: catalogGpu?.deviceClass || custom.deviceClass || 'laptop',
      vramGb: custom.vramGb ?? catalogGpu?.vramGb ?? null,
      benchmarkScore: catalogGpu?.benchmarkScore ?? null,
      benchmarkSource: catalogGpu?.benchmarkSource ?? null,
      verificationStatus: catalogGpu?.verificationStatus || 'unverified',
    },
    ramGb: custom.ramGb ?? null,
    storageGb: custom.storageGb ?? null,
    gpuTgpW: custom.gpuTgpW ?? null,
    displayResolution: custom.displayResolution || null,
  };
}

function evaluateNumericMetric({
  componentName,
  unit,
  actualValue,
  minRequired,
  recRequired,
  allowUnknownRecommendedPass = true,
}) {
  if (minRequired === null && recRequired === null) {
    return {
      status: 'unknown',
      actual: actualValue !== null && actualValue !== undefined ? `${actualValue} ${unit}` : null,
      requiredMinimum: null,
      requiredRecommended: null,
      reason: `Game does not disclose ${componentName} capacity in official requirements.`,
    };
  }

  if (actualValue === null || actualValue === undefined) {
    return {
      status: 'unknown',
      actual: null,
      requiredMinimum: minRequired !== null ? `${minRequired} ${unit}` : null,
      requiredRecommended: recRequired !== null ? `${recRequired} ${unit}` : null,
      reason: `User ${componentName} is unknown; cannot verify requirement without silent assumptions.`,
    };
  }

  const effectiveMin = minRequired ?? recRequired;
  if (effectiveMin !== null && actualValue < effectiveMin) {
    return {
      status: 'below_minimum',
      actual: `${actualValue} ${unit}`,
      requiredMinimum: minRequired !== null ? `${minRequired} ${unit}` : null,
      requiredRecommended: recRequired !== null ? `${recRequired} ${unit}` : null,
      reason: `Hardware ${componentName} (${actualValue} ${unit}) is below minimum requirement (${effectiveMin} ${unit}).`,
    };
  }

  if (recRequired !== null && actualValue >= recRequired) {
    return {
      status: 'meets_recommended',
      actual: `${actualValue} ${unit}`,
      requiredMinimum: minRequired !== null ? `${minRequired} ${unit}` : null,
      requiredRecommended: `${recRequired} ${unit}`,
      reason: `Hardware ${componentName} (${actualValue} ${unit}) meets or exceeds recommended (${recRequired} ${unit}).`,
    };
  }

  if (recRequired === null && minRequired !== null && actualValue >= minRequired) {
    return {
      status: allowUnknownRecommendedPass ? 'meets_minimum' : 'unknown',
      actual: `${actualValue} ${unit}`,
      requiredMinimum: `${minRequired} ${unit}`,
      requiredRecommended: null,
      reason: `Hardware ${componentName} (${actualValue} ${unit}) satisfies minimum (${minRequired} ${unit}); no recommended tier recorded.`,
    };
  }

  return {
    status: 'meets_minimum',
    actual: `${actualValue} ${unit}`,
    requiredMinimum: minRequired !== null ? `${minRequired} ${unit}` : null,
    requiredRecommended: recRequired !== null ? `${recRequired} ${unit}` : null,
    reason: `Hardware ${componentName} (${actualValue} ${unit}) meets minimum (${minRequired} ${unit}) but falls short of recommended (${recRequired} ${unit}).`,
  };
}

function evaluateCpuComponent(hw, minReq, recReq, minCues, recCues) {
  const minText = minReq?.cpuText || null;
  const recText = recReq?.cpuText || null;

  if (!minReq && !recReq) {
    return {
      status: 'unknown',
      actual: hw.cpu.label,
      requiredMinimum: null,
      requiredRecommended: null,
      matchedEquivalence: false,
      reason: 'No official CPU requirement recorded for this title.',
    };
  }

  if (!hw.cpu.label && hw.cpu.cores === null) {
    return {
      status: 'unknown',
      actual: null,
      requiredMinimum: minText,
      requiredRecommended: recText,
      matchedEquivalence: false,
      reason: 'Hardware CPU is missing; cannot verify CPU compatibility.',
    };
  }

  // Only establish deterministic equivalence from explicit numeric core-count cues
  // if the hardware record has a known physical core count; never guess model parity from strings.
  const canUseCoreCues =
    (minCues.minCores !== null || recCues.minCores !== null) && hw.cpu.cores !== null;

  if (!canUseCoreCues) {
    return {
      status: 'unknown',
      actual: hw.cpu.label ? `${hw.cpu.label}${hw.cpu.cores ? ` (${hw.cpu.cores}C)` : ''}` : null,
      requiredMinimum: minText,
      requiredRecommended: recText,
      matchedEquivalence: false,
      reason:
        'CPU model equivalence cannot be established confidently from vendor requirement text alone without verified comparative benchmark data; needs review.',
    };
  }

  const base = evaluateNumericMetric({
    componentName: 'CPU cores',
    unit: 'cores',
    actualValue: hw.cpu.cores,
    minRequired: minCues.minCores,
    recRequired: recCues.minCores,
  });

  return {
    status: base.status,
    actual: `${hw.cpu.label || 'Unknown CPU'} (${hw.cpu.cores}C/${hw.cpu.threads || '?'}T)`,
    requiredMinimum: minText,
    requiredRecommended: recText,
    matchedEquivalence: true,
    reason: `${base.reason} Note: Core count satisfies explicit baseline text; single-thread IPC and thermal boosts are not measured here.`,
  };
}

function evaluateGpuComponent(hw, minReq, recReq, minCues, recCues) {
  const minText = minReq?.gpuText || null;
  const recText = recReq?.gpuText || null;
  const deviceClassNote =
    hw.gpu.deviceClass === 'laptop'
      ? `Laptop GPU (${hw.gpuTgpW ? `${hw.gpuTgpW} W TGP` : 'TGP unknown'}) — vendor desktop GPU requirements do not translate 1:1 to mobile silicon.`
      : hw.gpu.deviceClass === 'integrated'
        ? 'Integrated GPU shares system memory and power envelope; expectations differ substantially from discrete graphics cards.'
        : 'Desktop discrete GPU class.';

  if (!minReq && !recReq) {
    return {
      status: 'unknown',
      actual: hw.gpu.label,
      deviceClass: hw.gpu.deviceClass,
      deviceClassNote,
      requiredMinimum: null,
      requiredRecommended: null,
      matchedEquivalence: false,
      reason: 'No official GPU requirement recorded for this title.',
    };
  }

  if (!hw.gpu.label && hw.gpu.vramGb === null) {
    return {
      status: 'unknown',
      actual: null,
      deviceClass: hw.gpu.deviceClass,
      deviceClassNote,
      requiredMinimum: minText,
      requiredRecommended: recText,
      matchedEquivalence: false,
      reason: 'Hardware GPU is missing; cannot verify graphics compatibility.',
    };
  }

  // Never guess shader/architecture equivalence across arbitrary desktop vs laptop model strings.
  // Only evaluate deterministically if VRAM cue or hard VRAM shortfall applies.
  const canUseVramCue =
    (minCues.minVramGb !== null || recCues.minVramGb !== null) &&
    hw.gpu.vramGb !== null &&
    hw.gpu.vramGb !== undefined;

  if (!canUseVramCue) {
    return {
      status: 'unknown',
      actual: hw.gpu.label
        ? `${hw.gpu.label}${hw.gpu.vramGb !== null && hw.gpu.vramGb !== undefined ? ` (${hw.gpu.vramGb} GB VRAM)` : ''}`
        : null,
      deviceClass: hw.gpu.deviceClass,
      deviceClassNote,
      requiredMinimum: minText,
      requiredRecommended: recText,
      matchedEquivalence: false,
      reason:
        'GPU performance equivalence cannot be established confidently from requirement text alone without verified GPU benchmark records; needs review.',
    };
  }

  const vramCheck = evaluateNumericMetric({
    componentName: 'GPU VRAM',
    unit: 'GB',
    actualValue: hw.gpu.vramGb,
    minRequired: minCues.minVramGb,
    recRequired: recCues.minVramGb,
  });

  return {
    status: vramCheck.status,
    actual: `${hw.gpu.label || 'Unknown GPU'} (${hw.gpu.vramGb} GB VRAM, ${hw.gpu.deviceClass})`,
    deviceClass: hw.gpu.deviceClass,
    deviceClassNote,
    requiredMinimum: minText,
    requiredRecommended: recText,
    matchedEquivalence: vramCheck.status === 'below_minimum' ? true : false,
    reason:
      vramCheck.status === 'below_minimum'
        ? `${vramCheck.reason} Graphics memory falls below the explicitly stated requirement.`
        : `${vramCheck.reason} ${hw.gpu.deviceClass === 'laptop' ? 'Laptop TGP and shader throughput still require benchmark validation in Step 09.' : ''}`.trim(),
  };
}

/**
 * Pure deterministic compatibility evaluation engine.
 * Independent of Express and React. Never infers FPS from official requirements.
 */
export function evaluateCompatibility({ hardwareInput, game, requirements = [], context = {} }) {
  const hw = normalizeHardwareForEvaluation(hardwareInput);
  if (!hw) {
    throw new Error('Hardware configuration is required for compatibility evaluation.');
  }

  const resolution = context.resolution || hw.displayResolution || '1920x1080';
  const targetFps = Number(context.targetFps) || 60;
  const preference = context.preference || 'balanced';
  const resolutionInfo = describeResolutionLoad(resolution);

  const minReq = requirements.find((r) => r.requirementType === 'minimum') || null;
  const recReq = requirements.find((r) => r.requirementType === 'recommended') || null;

  const minCues = extractExplicitRequirementCues(minReq);
  const recCues = extractExplicitRequirementCues(recReq);

  const cpuCheck = evaluateCpuComponent(hw, minReq, recReq, minCues, recCues);
  const gpuCheck = evaluateGpuComponent(hw, minReq, recReq, minCues, recCues);

  const vramCheck =
    minCues.minVramGb !== null || recCues.minVramGb !== null
      ? evaluateNumericMetric({
          componentName: 'VRAM',
          unit: 'GB',
          actualValue: hw.gpu.vramGb,
          minRequired: minCues.minVramGb,
          recRequired: recCues.minVramGb,
        })
      : {
          status: 'unknown',
          actual:
            hw.gpu.vramGb !== null && hw.gpu.vramGb !== undefined ? `${hw.gpu.vramGb} GB` : null,
          requiredMinimum: null,
          requiredRecommended: null,
          reason:
            'Official requirements do not isolate a standalone VRAM value; inspect GPU requirement text.',
        };

  const ramCheck = evaluateNumericMetric({
    componentName: 'System RAM',
    unit: 'GB',
    actualValue: hw.ramGb,
    minRequired: minReq?.ramGb ?? null,
    recRequired: recReq?.ramGb ?? null,
  });

  const storageCheck = evaluateNumericMetric({
    componentName: 'Storage space',
    unit: 'GB',
    actualValue: hw.storageGb,
    minRequired: minReq?.storageGb ?? null,
    recRequired: recReq?.storageGb ?? null,
  });

  const missingDataWarnings = [];
  if (requirements.length === 0) {
    missingDataWarnings.push(
      'No official PC minimum or recommended requirements are recorded for this game yet.'
    );
  }
  if (hw.sourceType === 'manual' || hw.verificationStatus === 'unverified') {
    missingDataWarnings.push(
      'Evaluated using user-entered manual hardware specifications (unverified). Confirm exact laptop SKU or component specs for higher certainty.'
    );
  } else if (hw.verificationStatus === 'sample') {
    missingDataWarnings.push(
      'Evaluated against a DEVELOPMENT SAMPLE hardware/game record, not production-verified vendor data.'
    );
  }
  if (hw.deviceClass === 'laptop' && (hw.gpuTgpW === null || hw.gpuTgpW === undefined)) {
    missingDataWarnings.push(
      'Laptop GPU power limit (TGP) is unknown; actual mobile GPU performance varies substantially with chassis wattage and cooling.'
    );
  }
  if (hw.deviceClass === 'laptop') {
    missingDataWarnings.push(
      'Official PC game requirements typically reference desktop hardware tiers; laptop GPUs with matching names do not have 1:1 parity.'
    );
  }
  if (cpuCheck.status === 'unknown' && requirements.length > 0) {
    missingDataWarnings.push(
      'CPU equivalence could not be confirmed automatically without curated comparative CPU benchmarks.'
    );
  }
  if (gpuCheck.status === 'unknown' && requirements.length > 0) {
    missingDataWarnings.push(
      'GPU equivalence could not be confirmed automatically from requirement text alone.'
    );
  }
  if (ramCheck.status === 'unknown' && (minReq?.ramGb || recReq?.ramGb)) {
    missingDataWarnings.push(
      'System RAM is missing or unverified against disclosed RAM requirements.'
    );
  }
  if (storageCheck.status === 'unknown' && (minReq?.storageGb || recReq?.storageGb)) {
    missingDataWarnings.push(
      'Storage capacity was omitted or not required in manual build; verify free disk space separately.'
    );
  }

  // Core compute components gate overall verdict (optional storage unknown does not trigger insufficient_data,
  // unless storage IS provided and falls below minimum).
  const coreStatuses = [cpuCheck.status, gpuCheck.status, ramCheck.status];
  if (minCues.minVramGb !== null || recCues.minVramGb !== null) {
    coreStatuses.push(vramCheck.status);
  }
  const allCheckedStatuses = [...coreStatuses];
  if (storageCheck.status !== 'unknown') {
    allCheckedStatuses.push(storageCheck.status);
  }

  let verdictKey = 'insufficient_data';
  if (requirements.length === 0) {
    verdictKey = 'insufficient_data';
  } else if (allCheckedStatuses.includes('below_minimum')) {
    verdictKey = 'below_minimum';
  } else if (coreStatuses.includes('unknown')) {
    verdictKey = 'insufficient_data';
  } else if (
    recReq &&
    coreStatuses.every((s) => s === 'meets_recommended') &&
    (storageCheck.status === 'meets_recommended' || storageCheck.status === 'unknown')
  ) {
    verdictKey = 'meets_recommended';
  } else {
    const worstPriority = Math.min(...coreStatuses.map((s) => COMPONENT_PRIORITY[s] ?? 1));
    verdictKey =
      worstPriority >= COMPONENT_PRIORITY.meets_minimum ? 'minimum_level' : 'insufficient_data';
  }

  let confidence = 'none';
  if (verdictKey !== 'insufficient_data') {
    const hasSampleOrManual =
      hw.verificationStatus !== 'verified' ||
      game?.verificationStatus === 'sample' ||
      !cpuCheck.matchedEquivalence ||
      !gpuCheck.matchedEquivalence;
    confidence = hasSampleOrManual ? 'low' : 'medium';
  } else if (verdictKey === 'below_minimum' && allCheckedStatuses.includes('below_minimum')) {
    confidence = hw.verificationStatus === 'verified' ? 'medium' : 'low';
  }

  // Never output 'below_minimum' with confidence 'none'
  if (verdictKey === 'below_minimum' && confidence === 'none') {
    confidence = 'low';
  }

  const rationale = [];
  if (verdictKey === 'below_minimum') {
    rationale.push(
      'At least one core hardware component falls below the disclosed minimum PC requirement.'
    );
  } else if (verdictKey === 'meets_recommended') {
    rationale.push(
      'All deterministically evaluated CPU, GPU/VRAM, and RAM thresholds satisfy the disclosed recommended baseline.'
    );
  } else if (verdictKey === 'minimum_level') {
    rationale.push(
      'All evaluated core components satisfy disclosed minimum requirements, but one or more fall short of recommended tiers.'
    );
  } else {
    rationale.push(
      'Critical requirement or hardware equivalence data is missing or cannot be verified without guessing; manual review is required.'
    );
  }
  rationale.push(resolutionInfo.note);
  rationale.push(
    `Selected target of ${targetFps} FPS (${preference} preference) is recorded as context only: official system requirements do NOT establish frame rates.`
  );

  const evidenceReferences = requirements.map((req) => ({
    requirementId: req.id,
    requirementType: req.requirementType,
    cpuText: req.cpuText,
    gpuText: req.gpuText,
    ramGb: req.ramGb,
    storageGb: req.storageGb,
    notes: req.notes || null,
    retrievedAt: req.retrievedAt || null,
    source: req.source
      ? {
          id: req.source.id,
          name: req.source.name,
          url: req.source.url,
          licenseNotes: req.source.licenseNotes || null,
          retrievedAt: req.source.retrievedAt || null,
        }
      : null,
  }));

  return {
    evaluationType: 'deterministic_requirements_v1',
    ruleVersion: COMPATIBILITY_RULE_VERSION,
    method: 'unavailable',
    confidence,
    confidenceNote:
      verdictKey === 'insufficient_data'
        ? 'Confidence is none because critical hardware or requirement equivalence could not be established.'
        : 'Confidence is capped below high because official system requirements are vendor baselines, not measured FPS benchmarks.',
    compatibilityCategory: COMPATIBILITY_CATEGORIES[verdictKey],
    compatibilityKey: verdictKey,
    fpsEstimate: {
      status: 'unavailable',
      range: null,
      averageFps: null,
      sampleCount: 0,
      caveat:
        'Official minimum/recommended requirements do not establish expected FPS. Benchmark-backed FPS estimation arrives in Step 09.',
    },
    checks: {
      cpu: cpuCheck,
      gpu: gpuCheck,
      ram: ramCheck,
      vram: vramCheck,
      storage: storageCheck,
    },
    missingDataWarnings,
    rationale,
    context: {
      resolution,
      targetFps,
      preference,
      resolutionRelativeTo1080p: resolutionInfo.relativeTo1080p,
      resolutionLoadNote: resolutionInfo.note,
      fpsDisclaimer:
        'Meeting minimum or recommended requirements does not guarantee target FPS at your chosen resolution.',
    },
    inputSnapshot: {
      game: {
        id: game?.id || null,
        title: game?.title || null,
        slug: game?.slug || null,
        verificationStatus: game?.verificationStatus || 'unverified',
      },
      hardware: hw,
    },
    evidenceReferences,
    limitations: [
      'Requirements comparison relies exclusively on curated numeric thresholds and explicit unambiguous cues (e.g. stated core counts or VRAM GB).',
      'Arbitrary GPU/CPU marketing names are never equated via fragile regex heuristics; unmatched tiers are reported as unknown/needs review.',
      'Thermal throttling, dual-channel RAM configuration, background loads, and laptop GPU TGP limits are not verified by static requirements alone.',
    ],
  };
}
