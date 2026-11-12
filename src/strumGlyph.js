export const GLYPH = { D: '↓', U: '↑', M: '⇣', X: '✕', '': '·' };
export const glyph = (d) => GLYPH[d] ?? (d === 'B' ? 'B' : /^[1-6]$/.test(d) ? d : '·');
