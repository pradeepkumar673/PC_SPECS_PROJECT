export const SETTINGS_RULE_VERSION = '1.0.0-settings';

const IMPACT_ORDER = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

const VISUAL_COST_ORDER = {
  low: 1,
  medium: 2,
  high: 3,
};

function parseValuesList(allowedValuesJson) {
  if (Array.isArray(allowedValuesJson)) return allowedValuesJson;
  if (allowedValuesJson && Array.isArray(allowedValuesJson.values)) {
    return allowedValuesJson.values;
  }
  return [];
}

/**
 * Conservatively detects verified hardware & game graphics capabilities.
 * Unknown hardware never silently claims proprietary features like DLSS or Frame Generation.
 */
export function detectHardwareCapabilities(hw, gameMetadata = null) {
  const gpuLabel = String(hw?.gpu?.label || '').toLowerCase();
  const arch = String(hw?.gpu?.architecture || '').toLowerCase();
  const deviceClass = hw?.deviceClass || hw?.gpu?.deviceClass || 'laptop';
  const vramGb = hw?.gpu?.vramGb ?? null;
  const gpuTgpW = hw?.gpuTgpW ?? null;

  const isNvidiaRtx = gpuLabel.includes('nvidia') && gpuLabel.includes('rtx');
  const isAdaOrBlackwell =
    arch.includes('ada') || arch.includes('blackwell') || /\brtx\s*[45]\d{3}\b/i.test(gpuLabel);
  const isRtCapableArm =
    isNvidiaRtx ||
    (gpuLabel.includes('radeon') && /\brx\s*[678]\d{3}\b/i.test(gpuLabel)) ||
    (gpuLabel.includes('intel') && gpuLabel.includes('arc'));

  const supportedList = Array.isArray(gameMetadata?.supportedTechnologies)
    ? gameMetadata.supportedTechnologies.map((t) => String(t).toLowerCase())
    : null;

  const gameSupportsFeature = (feature) => {
    if (!supportedList) return true; // No exclusion list recorded
    return supportedList.some((item) => item.includes(feature));
  };

  const supportsDlss = isNvidiaRtx && gameSupportsFeature('dlss');
  const supportsDlssFrameGen = isNvidiaRtx && isAdaOrBlackwell && gameSupportsFeature('frame');
  const supportsFsr = gameSupportsFeature('fsr');
  const supportsXess = gameSupportsFeature('xess');
  const supportsRayTracing =
    deviceClass !== 'integrated' &&
    isRtCapableArm &&
    vramGb !== null &&
    vramGb >= 8 &&
    gameSupportsFeature('ray');

  return {
    deviceClass,
    vramGb,
    gpuTgpW,
    supportsDlss,
    supportsDlssFrameGen,
    supportsFsr,
    supportsXess,
    supportsRayTracing,
  };
}

function getValueIndex(values, targetVal) {
  return values.findIndex((v) => String(v).toLowerCase() === String(targetVal).toLowerCase());
}

function evaluateRuleCondition(rule, { hw, caps, resolution, targetFps, preference, fpsEstimate }) {
  const cond = rule.conditionsJson || {};

  if (Array.isArray(cond.preferences) && !cond.preferences.includes(preference)) {
    return false;
  }
  if (Array.isArray(cond.deviceClasses) && !cond.deviceClasses.includes(caps.deviceClass)) {
    return false;
  }
  if (cond.minVramGb !== undefined && cond.minVramGb !== null) {
    if (caps.vramGb === null || caps.vramGb < cond.minVramGb) return false;
  }
  if (cond.maxVramGb !== undefined && cond.maxVramGb !== null) {
    if (caps.vramGb !== null && caps.vramGb > cond.maxVramGb) return false;
  }
  if (cond.requiresUnknownVram && caps.vramGb !== null && caps.vramGb !== undefined) {
    return false;
  }
  if (cond.minTgpW !== undefined && cond.minTgpW !== null) {
    if (caps.gpuTgpW === null || caps.gpuTgpW < cond.minTgpW) return false;
  }
  if (cond.requiresDlss && !caps.supportsDlss) {
    return false;
  }
  if (cond.requiresFrameGen && !caps.supportsDlssFrameGen) {
    return false;
  }
  if (cond.requiresRayTracing && !caps.supportsRayTracing) {
    return false;
  }
  if (cond.requiresTargetFpsMissed) {
    if (fpsEstimate?.averageFps === null || fpsEstimate?.averageFps === undefined) {
      return false;
    }
    if (fpsEstimate.averageFps >= targetFps) return false;
  }
  if (cond.minTargetFps !== undefined && targetFps < cond.minTargetFps) {
    return false;
  }
  if (Array.isArray(cond.resolutions) && !cond.resolutions.includes(resolution)) {
    return false;
  }
  if (cond.gpuVerificationRequired && hw.verificationStatus !== 'verified') {
    return false;
  }

  return true;
}

function clampToAllowedPreference(values, preference, caps) {
  if (values.length === 0) return 'Off';
  if (values.length === 2 && values.includes('Off') && values.includes('On')) {
    return 'Off'; // Conservative default for expensive toggles without proven headroom
  }

  let idx = Math.floor((values.length - 1) / 2); // Balanced middle
  if (preference === 'performance') {
    idx = 0;
  } else if (
    preference === 'quality' &&
    caps.deviceClass !== 'integrated' &&
    (caps.vramGb ?? 0) >= 8
  ) {
    idx = Math.min(values.length - 1, Math.ceil((values.length - 1) * 0.75));
  }

  if (caps.vramGb === null || caps.vramGb < 6 || caps.deviceClass === 'integrated') {
    idx = 0;
  }
  return values[idx];
}

function buildMissingCatalogBaseline({
  caps,
  targetFps,
  resolution,
  preference,
  fpsEstimate,
  overrides,
}) {
  const baseline = [];
  const excludedUnsupportedTechnologies = [];

  if (!caps.supportsDlss) {
    excludedUnsupportedTechnologies.push({
      feature: 'DLSS Super Resolution',
      reason: 'GPU is not verified as NVIDIA RTX or game metadata does not confirm DLSS support.',
    });
  }
  if (!caps.supportsDlssFrameGen) {
    excludedUnsupportedTechnologies.push({
      feature: 'DLSS Frame Generation',
      reason: 'Requires RTX 40/50 (Ada/Blackwell) class GPU and verified game support.',
    });
  }
  if (!caps.supportsRayTracing) {
    excludedUnsupportedTechnologies.push({
      feature: 'Hardware Ray Tracing',
      reason:
        caps.deviceClass === 'integrated'
          ? 'Disabled automatically on integrated graphics.'
          : 'Requires RT-capable discrete GPU with >= 8 GB VRAM.',
    });
  }

  const fallbackUpscaler = overrides.upscaling
    ? overrides.upscaling
    : caps.supportsDlss
      ? 'DLSS Quality'
      : caps.supportsFsr
        ? 'FSR Quality'
        : 'Native';

  baseline.push({
    settingKey: 'general_preset_baseline',
    displayName: 'General Visual Quality Tier',
    settingType: 'enum',
    allowedValues: ['Low', 'Medium', 'High'],
    recommendedValue:
      caps.deviceClass === 'integrated' || (caps.vramGb !== null && caps.vramGb < 6)
        ? 'Low'
        : preference === 'performance'
          ? 'Medium'
          : 'Medium',
    confidence: 'low',
    isEvidenceBacked: false,
    ruleVersion: SETTINGS_RULE_VERSION,
    evidenceBenchmarkIds: [],
    performanceImpact: 'high',
    visualImpact: 'medium',
    rationale: `General conservative baseline for ${resolution} targeting ${targetFps} FPS because this game lacks a curated settings catalog.`,
    warning: 'General suggestion only — NOT a verified game-specific or benchmark-proven optimum.',
  });

  baseline.push({
    settingKey: 'general_upscaling',
    displayName: 'Spatial / Temporal Upscaling',
    settingType: 'enum',
    allowedValues: caps.supportsDlss
      ? ['Native', 'DLSS Quality', 'FSR Quality']
      : ['Native', 'FSR Quality'],
    recommendedValue: fallbackUpscaler,
    confidence: 'low',
    isEvidenceBacked: false,
    ruleVersion: SETTINGS_RULE_VERSION,
    evidenceBenchmarkIds: [],
    performanceImpact: 'high',
    visualImpact: 'low',
    rationale:
      'Conservative upscaling baseline restricted to hardware-supported technologies only.',
    warning: 'Actual upscaler availability depends on uncatalogued per-game engine support.',
  });

  return {
    recommendationMode: 'heuristic_baseline',
    isHeuristicBaseline: true,
    profileAvailable: false,
    ruleVersion: SETTINGS_RULE_VERSION,
    recommendations: baseline,
    excludedUnsupportedTechnologies,
    expectedFps: {
      status: fpsEstimate?.method || 'unavailable',
      range: fpsEstimate?.fpsRange || null,
      averageFps: fpsEstimate?.averageFps ?? null,
      low1PercentFps: fpsEstimate?.low1PercentFps ?? null,
      renderedBaseFpsNote: null,
      caveat:
        'Per-setting FPS gains are never fabricated. Real FPS expectations require matching verified benchmarks.',
    },
    warnings: [
      'This game does not have a curated game-specific settings catalog yet; showing a conservative general suggestion, not a benchmark-proven optimum.',
      ...(caps.vramGb === null
        ? ['VRAM is unknown; texture and shadow budgets capped conservatively.']
        : []),
    ],
  };
}

/**
 * Pure domain recommendation engine for Step 10.
 * Evaluates curated GameSettingProfile + SettingRecommendationRule entries against
 * verified hardware capabilities, benchmark FPS evidence, and user overrides.
 */
export function evaluateSettingsRecommendations({
  hardwareInput,
  game,
  settingProfiles = [],
  rules = [],
  benchmarks = [],
  fpsEstimate = null,
  context = {},
}) {
  if (!hardwareInput) {
    throw new Error('Hardware configuration is required for settings recommendations.');
  }

  // Normalize hardware fields cleanly without inventing missing specs
  const hw = hardwareInput.laptopConfiguration
    ? {
        deviceClass: hardwareInput.laptopConfiguration.gpu?.deviceClass || 'laptop',
        gpuTgpW: hardwareInput.laptopConfiguration.gpuTgpW ?? null,
        verificationStatus: hardwareInput.laptopConfiguration.verificationStatus || 'unverified',
        gpu: {
          label:
            `${hardwareInput.laptopConfiguration.gpu?.vendor || ''} ${hardwareInput.laptopConfiguration.gpu?.model || ''}`.trim(),
          deviceClass: hardwareInput.laptopConfiguration.gpu?.deviceClass || 'laptop',
          vramGb: hardwareInput.laptopConfiguration.gpu?.vramGb ?? null,
          architecture: hardwareInput.laptopConfiguration.gpu?.architecture || null,
        },
        ramGb: hardwareInput.laptopConfiguration.ramGb ?? null,
      }
    : {
        deviceClass:
          hardwareInput.catalogGpu?.deviceClass ||
          hardwareInput.customSpecs?.deviceClass ||
          'laptop',
        gpuTgpW: hardwareInput.customSpecs?.gpuTgpW ?? null,
        verificationStatus: 'unverified',
        gpu: {
          label: hardwareInput.catalogGpu
            ? `${hardwareInput.catalogGpu.vendor} ${hardwareInput.catalogGpu.model}`.trim()
            : hardwareInput.customSpecs?.gpuLabel || '',
          deviceClass:
            hardwareInput.catalogGpu?.deviceClass ||
            hardwareInput.customSpecs?.deviceClass ||
            'laptop',
          vramGb: hardwareInput.customSpecs?.vramGb ?? hardwareInput.catalogGpu?.vramGb ?? null,
          architecture: hardwareInput.catalogGpu?.architecture || null,
        },
        ramGb: hardwareInput.customSpecs?.ramGb ?? null,
      };

  const resolution = context.resolution || '1920x1080';
  const targetFps = Number(context.targetFps) || 60;
  const preference = context.preference || 'balanced';
  const overrides = context.overrides || {};

  const caps = detectHardwareCapabilities(hw, game?.sourceMetadata || null);

  if (!Array.isArray(settingProfiles) || settingProfiles.length === 0) {
    return buildMissingCatalogBaseline({
      caps,
      targetFps,
      resolution,
      preference,
      fpsEstimate,
      overrides,
    });
  }

  const benchmarkIdsSet = new Set(benchmarks.map((b) => b.id).filter(Boolean));
  const excludedUnsupportedTechnologies = [];
  const warnings = [];

  if (caps.vramGb === null) {
    warnings.push('GPU VRAM is unknown; VRAM-heavy settings capped to conservative values.');
  } else if (caps.vramGb < 6) {
    warnings.push(
      `VRAM (${caps.vramGb} GB) constrains high-resolution textures and ray tracing features.`
    );
  }
  if (caps.deviceClass === 'laptop' && (caps.gpuTgpW === null || caps.gpuTgpW === undefined)) {
    warnings.push('Laptop GPU TGP is unknown; sustained boost headroom cannot be verified.');
  }

  const targetMissed =
    fpsEstimate?.averageFps !== null &&
    fpsEstimate?.averageFps !== undefined &&
    fpsEstimate.averageFps < targetFps;

  if (targetMissed) {
    warnings.push(
      `Measured/estimated FPS (${fpsEstimate.averageFps} FPS) misses target (${targetFps} FPS); prioritizing lower-impact tuning on heavy settings.`
    );
  }

  const recommendations = [];
  let evidenceCount = 0;

  // Order settings stably: critical/high impact & low visual cost first for clear tuning narrative
  const sortedProfiles = [...settingProfiles].sort((a, b) => {
    const perfDiff =
      (IMPACT_ORDER[b.performanceImpact] || 0) - (IMPACT_ORDER[a.performanceImpact] || 0);
    if (perfDiff !== 0) return perfDiff;
    return (VISUAL_COST_ORDER[a.visualImpact] || 0) - (VISUAL_COST_ORDER[b.visualImpact] || 0);
  });

  for (const profile of sortedProfiles) {
    const values = parseValuesList(profile.allowedValuesJson);
    const meta =
      profile.allowedValuesJson && !Array.isArray(profile.allowedValuesJson)
        ? profile.allowedValuesJson
        : {};
    const requiredTechnology = meta.requiredTechnology || null;
    const minVramForHigh = meta.minVramForHigh ?? null;

    // 1. Hardware/Game feature exclusion check (DLSS / Frame Generation / Ray Tracing)
    const lowerKey = profile.settingKey.toLowerCase();
    const unsupportedReasons = [];
    if (requiredTechnology === 'dlss' && !caps.supportsDlss) {
      unsupportedReasons.push('GPU is not NVIDIA RTX or title does not verify DLSS support.');
    }
    if (
      (requiredTechnology === 'frame_generation' || lowerKey.includes('frame_gen')) &&
      !caps.supportsDlssFrameGen
    ) {
      unsupportedReasons.push(
        'Frame Generation requires NVIDIA RTX 40/50 (Ada/Blackwell) class GPU and verified game support.'
      );
    }
    if (
      (requiredTechnology === 'ray_tracing' || lowerKey.includes('ray_trac')) &&
      !caps.supportsRayTracing
    ) {
      unsupportedReasons.push(
        caps.deviceClass === 'integrated'
          ? 'Ray tracing is excluded on integrated GPUs.'
          : 'Requires RT-capable GPU with >= 8 GB VRAM.'
      );
    }

    if (unsupportedReasons.length > 0) {
      const offValue =
        values.find((v) => ['off', 'none', 'disabled'].includes(String(v).toLowerCase())) ||
        values[0] ||
        'Off';
      excludedUnsupportedTechnologies.push({
        settingKey: profile.settingKey,
        feature: profile.displayName,
        reason: unsupportedReasons[0],
      });

      const userTriedUnsupported =
        overrides[profile.settingKey] !== undefined &&
        String(overrides[profile.settingKey]).toLowerCase() !== String(offValue).toLowerCase();

      if (userTriedUnsupported) {
        warnings.push(
          `Requested "${overrides[profile.settingKey]}" for ${profile.displayName} is unsupported on this hardware and was overridden to "${offValue}".`
        );
      }

      recommendations.push({
        settingKey: profile.settingKey,
        displayName: profile.displayName,
        settingType: profile.settingType,
        allowedValues: values,
        recommendedValue: offValue,
        userOverride: userTriedUnsupported ? overrides[profile.settingKey] : null,
        confidence: 'medium',
        isEvidenceBacked: false,
        supportedOnHardware: false,
        ruleVersion: profile.ruleVersion || SETTINGS_RULE_VERSION,
        evidenceBenchmarkIds: [],
        performanceImpact: profile.performanceImpact,
        visualImpact: profile.visualImpact,
        gameVersion: profile.gameVersion || null,
        rationale: unsupportedReasons[0],
      });
      continue;
    }

    // 2. Match matching curated rules for this settingKey
    const matchingRules = rules.filter(
      (r) =>
        r.conditionsJson?.settingKey === profile.settingKey &&
        evaluateRuleCondition(r, { hw, caps, resolution, targetFps, preference, fpsEstimate })
    );

    // Filter out any upscaler value unsupported by GPU (e.g. DLSS inside upscaling_mode enum)
    const hardwareValidValues = values.filter((val) => {
      const lowVal = String(val).toLowerCase();
      if (lowVal.includes('dlss') && !caps.supportsDlss) return false;
      if (lowVal.includes('frame') && !caps.supportsDlssFrameGen) return false;
      return true;
    });

    if (!caps.supportsDlss && values.some((v) => String(v).toLowerCase().includes('dlss'))) {
      excludedUnsupportedTechnologies.push({
        settingKey: profile.settingKey,
        feature: 'DLSS options',
        reason: 'NVIDIA RTX hardware required for DLSS upscaling presets.',
      });
    }

    // Prefer rule with real linked benchmark evidence IDs
    const evidenceBackedRule = matchingRules.find(
      (r) =>
        Array.isArray(r.evidenceBenchmarkIds) &&
        r.evidenceBenchmarkIds.some((id) => benchmarkIdsSet.has(id))
    );
    const chosenRule = evidenceBackedRule || matchingRules[0] || null;

    let selectedValue = chosenRule
      ? chosenRule.recommendedValue
      : clampToAllowedPreference(hardwareValidValues, preference, caps);

    // Ensure rule choice never picks an unsupported upscaler or exceeds VRAM ceiling
    if (hardwareValidValues.length > 0 && !hardwareValidValues.includes(selectedValue)) {
      selectedValue = clampToAllowedPreference(hardwareValidValues, preference, caps);
    }

    if (
      minVramForHigh !== null &&
      (caps.vramGb === null || caps.vramGb < minVramForHigh) &&
      hardwareValidValues.length >= 2
    ) {
      const idx = getValueIndex(hardwareValidValues, selectedValue);
      const maxSafeIdx = caps.vramGb !== null && caps.vramGb >= 6 ? 1 : 0;
      if (idx > maxSafeIdx || idx === -1) {
        selectedValue = hardwareValidValues[maxSafeIdx];
      }
    }

    // Step down heavy setting automatically if target FPS is missed & no explicit override
    if (
      targetMissed &&
      IMPACT_ORDER[profile.performanceImpact] >= IMPACT_ORDER.high &&
      !overrides[profile.settingKey] &&
      hardwareValidValues.length >= 2
    ) {
      const curIdx = getValueIndex(hardwareValidValues, selectedValue);
      if (curIdx > 0) {
        selectedValue = hardwareValidValues[curIdx - 1];
      }
    }

    // Apply valid user interactive override cleanly
    const requestedOverride = overrides[profile.settingKey];
    let overrideWarning = null;
    if (requestedOverride !== undefined && requestedOverride !== null) {
      if (
        hardwareValidValues.some(
          (v) => String(v).toLowerCase() === String(requestedOverride).toLowerCase()
        )
      ) {
        selectedValue = hardwareValidValues.find(
          (v) => String(v).toLowerCase() === String(requestedOverride).toLowerCase()
        );
        if (
          minVramForHigh !== null &&
          (caps.vramGb === null || caps.vramGb < minVramForHigh) &&
          getValueIndex(hardwareValidValues, selectedValue) >= hardwareValidValues.length - 1
        ) {
          overrideWarning = `Selected "${selectedValue}" may exceed available VRAM (${caps.vramGb ?? 'Unknown'} GB).`;
          warnings.push(`${profile.displayName}: ${overrideWarning}`);
        }
      } else {
        overrideWarning = `Option "${requestedOverride}" is unsupported on this hardware or invalid for ${profile.displayName}.`;
        warnings.push(overrideWarning);
      }
    }

    const linkedEvidence = chosenRule
      ? (chosenRule.evidenceBenchmarkIds || []).filter((id) => benchmarkIdsSet.has(id))
      : [];
    const isEvidenceBacked = linkedEvidence.length > 0;
    if (isEvidenceBacked) evidenceCount += 1;

    let rationale = chosenRule
      ? chosenRule.rationale
      : `Conservative ${preference} baseline (${profile.performanceImpact} perf impact, ${profile.visualImpact} visual impact).`;
    if (targetMissed && !evidenceBackedRule) {
      rationale = `${rationale} Stepped conservatively because benchmark/estimated FPS misses target ${targetFps} FPS (per-setting FPS gain is not fabricated).`;
    }
    if (overrideWarning) {
      rationale = `${rationale} Warning: ${overrideWarning}`;
    }

    recommendations.push({
      settingKey: profile.settingKey,
      displayName: profile.displayName,
      settingType: profile.settingType,
      allowedValues: hardwareValidValues,
      recommendedValue: selectedValue,
      userOverride: requestedOverride ?? null,
      confidence: isEvidenceBacked
        ? hw.verificationStatus === 'verified'
          ? 'high'
          : 'medium'
        : 'low',
      isEvidenceBacked,
      supportedOnHardware: true,
      ruleVersion: chosenRule?.ruleVersion || profile.ruleVersion || SETTINGS_RULE_VERSION,
      evidenceBenchmarkIds: linkedEvidence,
      performanceImpact: profile.performanceImpact,
      visualImpact: profile.visualImpact,
      gameVersion: profile.gameVersion || null,
      rationale,
    });
  }

  const fgSetting = recommendations.find((r) => r.settingKey.toLowerCase().includes('frame_gen'));
  const fgEnabled =
    fgSetting &&
    ['on', 'true', 'enabled'].includes(String(fgSetting.recommendedValue).toLowerCase());

  const recommendationMode = evidenceCount > 0 ? 'evidence_backed' : 'heuristic_rule';
  const isHeuristicBaseline = evidenceCount === 0;

  if (isHeuristicBaseline) {
    warnings.push(
      'No verified benchmark evidence IDs back these rules yet — treat this profile as a general rule suggestion, not a benchmark-proven optimum.'
    );
  }

  return {
    recommendationMode,
    isHeuristicBaseline,
    profileAvailable: true,
    ruleVersion: SETTINGS_RULE_VERSION,
    recommendations,
    excludedUnsupportedTechnologies,
    expectedFps: {
      status: fpsEstimate?.method || 'unavailable',
      range: fpsEstimate?.fpsRange || null,
      averageFps: fpsEstimate?.averageFps ?? null,
      low1PercentFps: fpsEstimate?.low1PercentFps ?? null,
      renderedBaseFpsNote: fgEnabled
        ? 'Frame Generation inserts interpolated output frames; interactive input responsiveness still reflects your underlying rendered base FPS rather than the frame-generated total.'
        : null,
      caveat:
        'Per-setting FPS gains are never invented. Expected FPS reflects benchmark evidence or remains unavailable until verified runs are imported.',
    },
    warnings,
  };
}
