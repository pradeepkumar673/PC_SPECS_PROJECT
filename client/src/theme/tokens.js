export const DESIGN_TOKENS = {
  colors: [
    { name: 'Ink Black', token: '--gip-ink-black', hex: '#12100e', role: 'Primary canvas' },
    { name: 'Charcoal', token: '--gip-charcoal', hex: '#1b1814', role: 'Elevated panels' },
    {
      name: 'Aged Parchment',
      token: '--gip-parchment',
      hex: '#f2e8d2',
      role: 'Light card & primary ink contrast',
    },
    {
      name: 'Antique Gold',
      token: '--gip-gold',
      hex: '#c8a25a',
      role: 'Frames, borders & highlights',
    },
    {
      name: 'Vermilion',
      token: '--gip-vermilion',
      hex: '#b83a2d',
      role: 'Alerts & impact accents',
    },
    {
      name: 'Muted Stone',
      token: '--gip-stone',
      hex: '#8f8574',
      role: 'Secondary metadata & captions',
    },
    { name: 'Jade Sage', token: '--gip-jade', hex: '#4f8f69', role: 'Verified / passing status' },
  ],
  breakpoints: {
    mobile: '360px',
    tablet: '768px',
    desktop: '1440px',
  },
  radii: {
    sm: '6px',
    md: '10px',
    lg: '14px',
  },
};
