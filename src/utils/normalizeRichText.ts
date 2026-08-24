const FONT_FALLBACKS: Record<string, string> = {
  inter: '"Inter", Arial, sans-serif',
  roboto: '"Roboto", Arial, sans-serif',
  'open-sans': '"Open Sans", Arial, sans-serif',
  poppins: '"Poppins", Arial, sans-serif',
  montserrat: '"Montserrat", Arial, sans-serif',
  lato: '"Lato", Arial, sans-serif',
  nunito: '"Nunito", Arial, sans-serif',
  'source-sans-3': '"Source Sans 3", Arial, sans-serif',
  merriweather: '"Merriweather", Georgia, serif',
  'playfair-display': '"Playfair Display", Georgia, serif',
};

const FONT_LABELS: Record<string, string> = {
  inter: 'Inter',
  roboto: 'Roboto',
  'open-sans': 'Open Sans',
  poppins: 'Poppins',
  montserrat: 'Montserrat',
  lato: 'Lato',
  nunito: 'Nunito',
  'source-sans-3': 'Source Sans 3',
  merriweather: 'Merriweather',
  'playfair-display': 'Playfair Display',
};

function resolveCssFontFamily(label: string): string {
  const lower = label.toLowerCase();
  for (const [key, css] of Object.entries(FONT_FALLBACKS)) {
    if (FONT_LABELS[key].toLowerCase() === lower) return css;
  }
  return `"${label}", Arial, sans-serif`;
}

const FONT_TAG_RE = /<font\b[^>]*>/gi;
const FONT_CLOSE_RE = /<\/font>/gi;

function normalizeLegacyFontTags(html: string): string {
  let result = html.replace(FONT_TAG_RE, (match) => {
    const faceMatch = match.match(/face\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i);
    if (!faceMatch) return '<span>';
    const face = faceMatch[1] || faceMatch[2] || faceMatch[3];
    const cssFamily = resolveCssFontFamily(face);
    const sizeMatch = match.match(/size\s*=\s*(?:"(\d+)"|'(\d+)'|(\d+))/i);
    let extraStyle = '';
    if (sizeMatch) {
      const size = parseInt(sizeMatch[1] || sizeMatch[2] || sizeMatch[3], 10);
      if (Number.isFinite(size) && size > 0) {
        const px = Math.round(size * 1.2);
        extraStyle += `font-size:${px}px;`;
      }
    }
    return `<span style="font-family:${cssFamily};${extraStyle}">`;
  });
  result = result.replace(FONT_CLOSE_RE, '</span>');
  return result;
}

const FONT_FACE_IN_STYLE_RE = /font-family\s*:\s*([^;""']+)(?:"[^"]*"|'[^']*')?\s*;?/gi;

function normalizeFontFamilyValues(html: string): string {
  return html.replace(FONT_FACE_IN_STYLE_RE, (match, value) => {
    const trimmed = value.trim();
    if (!trimmed) return match;
    if (trimmed.startsWith('"') || trimmed.startsWith("'")) return match;
    const css = resolveCssFontFamily(trimmed);
    return `font-family:${css};`;
  });
}

export function normalizeRichText(html: string | undefined | null): string {
  if (!html) return '';
  let result = html;
  result = normalizeLegacyFontTags(result);
  result = normalizeFontFamilyValues(result);
  return result;
}

export function normalizeResumeData(resume: Record<string, unknown>): Record<string, unknown> {
  if (!resume || typeof resume !== 'object') return resume;
  const data = resume as Record<string, unknown>;
  const normalized = { ...data } as Record<string, unknown>;
  if (Array.isArray(normalized.blocks)) {
    normalized.blocks = (normalized.blocks as Record<string, unknown>[]).map((block) => {
      if (!block || typeof block !== 'object') return block;
      const nb = { ...block } as Record<string, unknown>;
      if (typeof nb.content === 'string') {
        nb.content = normalizeRichText(nb.content as string);
      }
      if (Array.isArray(nb.content)) {
        nb.content = (nb.content as Record<string, unknown>[]).map((item) => {
          if (typeof item === 'string') return normalizeRichText(item);
          if (item && typeof item === 'object' && typeof (item as Record<string, unknown>).content === 'string') {
            return { ...item, content: normalizeRichText((item as Record<string, unknown>).content as string) };
          }
          return item;
        });
      }
      return nb;
    });
  }
  return normalized;
}
