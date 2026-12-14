/**
 * Clearly labeled illustrative demonstration datasets for Prompt 3 homepage
 * preview sections (Section 4 Performance Preview & Section 5 Laptop Preview).
 * Never mixed into live database compatibility or benchmark verdicts.
 */

export const EDITORIAL_STEPS = [
  {
    number: '01',
    title: 'SELECT YOUR LAPTOP',
    summary:
      'Identify your exact manufacturer SKU—down to GPU TGP wattage, VRAM, and memory—or compose a verified manual specification.',
    to: '/hardware',
    cta: 'Open Hardware Studio',
  },
  {
    number: '02',
    title: 'CHOOSE YOUR GAME',
    summary:
      'Inspect official minimum and recommended engine baselines alongside disclosed release metadata across curated titles.',
    to: '/games',
    cta: 'Browse Collection',
  },
  {
    number: '03',
    title: 'DISCOVER YOUR PERFORMANCE',
    summary:
      'Review deterministic component bottlenecks, audited FPS benchmark evidence ranges, and practical graphics preset tuning.',
    to: '/overview',
    cta: 'Compare Performance',
  },
];

export const DEMO_PERFORMANCE_CHART = [
  { label: '1080p Balanced', fps: 102, note: 'Demo profile • Volumetric Fog Medium' },
  { label: '1080p High', fps: 84, note: 'Demo profile • Native TAA' },
  { label: '1440p Medium', fps: 71, note: 'Demo profile • Quality Upscaling' },
  { label: '1440p High', fps: 58, note: 'Demo profile • Native' },
];

export const DEMO_SETTINGS_PREVIEW = [
  { setting: 'Texture Quality', recommendation: 'High (8 GB VRAM Fit)', impact: 'Low FPS Cost' },
  { setting: 'Shadow Resolution', recommendation: 'Medium', impact: '+11% Frame Pacing' },
  { setting: 'Volumetric Fog', recommendation: 'Medium', impact: '+16% Avg FPS' },
  { setting: 'Hardware Upscaler', recommendation: 'DLSS / FSR Quality', impact: 'GPU Class Gated' },
];

export const DEMO_LAPTOP_STORY = {
  profileName: 'Legion / Studio Reference Rig',
  label: 'Demonstration Data (Sample Only)',
  cpu: 'AMD Ryzen 7 7840HS [Sample]',
  gpu: 'GeForce RTX 4060 Laptop [Sample]',
  tgp: '115W TGP',
  vram: '8 GB GDDR6',
  ram: '16 GB DDR5-5600',
  gamesEvaluated: 12,
  compatibleGames: 10,
  conditionalGames: 2,
  overview:
    'Strong 1080p High headroom across modern DX12 titles; reducing volumetric lighting and ultra shadow cascades sustains smooth 60+ FPS pacing at 1440p.',
};
