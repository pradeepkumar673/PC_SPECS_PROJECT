export const TAMIL_LABELS = {
  brandTitle: 'கணிப்பொறி விளையாட்டு ஆய்வு',
  nav: {
    home: { ta: 'முகப்பு', en: 'Home' },
    games: { ta: 'விளையாட்டுகள்', en: 'Games' },
    hardware: { ta: 'வன்பொருள்', en: 'Hardware' },
    performance: { ta: 'செயல்திறன்', en: 'Performance' },
    analysis: { ta: 'பகுப்பாய்வு', en: 'Analysis' },
    designSystem: { ta: 'வடிவமைப்பு', en: 'Design System' },
  },
  sections: {
    heroEyebrow: 'திறந்த வன்பொருள் நுண்ணறிவு • Tamil Ink-Wash RPG UI',
    heroHeading: 'உங்கள் மடிக்கணினிக்கு சரியான விளையாட்டு திறன்',
    compatibility: 'இணக்கத்தன்மை மதிப்பீடு',
    provenance: 'தரவு ஆதாரம்',
    analysisRunning: 'தரவு பகுப்பாய்வு நடைபெறுகிறது…',
  },
};

export const TAMIL_RAIN_CORPUS =
  'அ ஆ இ ஈ உ ஊ எ ஏ ஐ ஒ ஓ ஔ க கா கி கீ கு கூ கெ கே கை கொ கோ கௌ க் ச சா சி சீ சு சூ செ சே சை த தா தி தீ து தூ தெ தே தை த் ந நா நி நீ நு நூ நெ நே நை ந் ப பா பி பீ பு பூ பெ பே பை ப் ம மா மி மீ மு மூ மெ மே மை ம் வ வா வி வீ வு வூ வெ வே வை வ் ழ ழி ழீ ழு ழூ ழ் ண ணி ண் ற றி ற்';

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
