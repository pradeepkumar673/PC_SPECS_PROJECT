export const TAMIL_LABELS = {
  brandTitle: 'Hardware & Game Codex',
  nav: {
    home: { ta: 'Home', en: 'Home' },
    games: { ta: 'Library', en: 'Games' },
    hardware: { ta: 'Hardware', en: 'Hardware' },
    performance: { ta: 'Telemetry', en: 'Performance' },
    analysis: { ta: 'Analysis', en: 'Analysis' },
    designSystem: { ta: 'Codex', en: 'Design System' },
  },
  sections: {
    heroEyebrow: 'Evidence-Backed Hardware Intelligence',
    heroHeading: 'Match Your Laptop To Every World',
    compatibility: 'Compatibility Assessment',
    provenance: 'Verified Source Provenance',
    analysisRunning: 'Evaluating hardware & telemetry rules…',
  },
};

export const TAMIL_RAIN_CORPUS =
  'அ ஆ இ ஈ உ ஊ எ ஏ ஐ ஒ ஓ ஔ க ங ச ஞ ட ண த ந ப ம ய ர ல வ ழ ள ற ன கா கி கீ கு கூ கெ கே கை கொ கோ கௌ க் சா சி சீ சு சூ த தா தி தீ து தூ ந நா நி நீ நு நூ ப பா பி பீ பு பூ ம மா மி மீ மு மூ வ வா வி வீ ழ ழி ழீ ழு ழூ ழ் ண ணி ண் ற றி ற்';

/**
 * Segments Tamil text into full grapheme clusters (consonant + vowel sign / pulli)
 * using Intl.Segmenter so combining marks never detach into orphaned glyphs.
 */
export function segmentTamilGraphemes(text) {
  if (!text || typeof text !== 'string') return [];
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const segmenter = new Intl.Segmenter('ta', { granularity: 'grapheme' });
    return Array.from(segmenter.segment(cleaned), (s) => s.segment).filter(
      (g) => g.trim().length > 0
    );
  }

  // Fallback grouping base Tamil letter + combining vowel signs/virama (\u0B82-\u0BCD, \u0BD7)
  const matches = cleaned.match(/[\u0B80-\u0BFF][\u0B82\u0BBE-\u0BCD\u0BD7]*/g);
  return matches || [];
}
