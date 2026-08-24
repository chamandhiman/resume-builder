export const FONT_FAMILIES = {
  inter: {
    label: 'Inter',
    css: '"Inter", Arial, sans-serif',
    googleFamily: 'Inter',
  },
  roboto: {
    label: 'Roboto',
    css: '"Roboto", Arial, sans-serif',
    googleFamily: 'Roboto',
  },
  'open-sans': {
    label: 'Open Sans',
    css: '"Open Sans", Arial, sans-serif',
    googleFamily: 'Open Sans',
  },
  poppins: {
    label: 'Poppins',
    css: '"Poppins", Arial, sans-serif',
    googleFamily: 'Poppins',
  },
  montserrat: {
    label: 'Montserrat',
    css: '"Montserrat", Arial, sans-serif',
    googleFamily: 'Montserrat',
  },
  lato: {
    label: 'Lato',
    css: '"Lato", Arial, sans-serif',
    googleFamily: 'Lato',
  },
  nunito: {
    label: 'Nunito',
    css: '"Nunito", Arial, sans-serif',
    googleFamily: 'Nunito',
  },
  'source-sans-3': {
    label: 'Source Sans 3',
    css: '"Source Sans 3", Arial, sans-serif',
    googleFamily: 'Source Sans 3',
  },
  merriweather: {
    label: 'Merriweather',
    css: '"Merriweather", Georgia, serif',
    googleFamily: 'Merriweather',
  },
  'playfair-display': {
    label: 'Playfair Display',
    css: '"Playfair Display", Georgia, serif',
    googleFamily: 'Playfair Display',
  },
} as const;

export type FontFamilyKey = keyof typeof FONT_FAMILIES;
export type FontFamilyValue = (typeof FONT_FAMILIES)[FontFamilyKey];

export function getFontCss(key: string): string {
  return FONT_FAMILIES[key as FontFamilyKey]?.css ?? FONT_FAMILIES.poppins.css;
}

export function getFontLabel(key: string): string {
  return FONT_FAMILIES[key as FontFamilyKey]?.label ?? FONT_FAMILIES.poppins.label;
}

export function getFontGoogleFamily(key: string): string {
  return FONT_FAMILIES[key as FontFamilyKey]?.googleFamily ?? FONT_FAMILIES.poppins.googleFamily;
}

export function extractFontFamilyFromCss(cssFontFamily: string | undefined): string | null {
  if (!cssFontFamily) return null;
  const normalized = cssFontFamily.replace(/['"]/g, '').split(',')[0].trim();
  const match = Object.entries(FONT_FAMILIES).find(([, cfg]) => cfg.label === normalized);
  if (match) return match[0];
  const lower = normalized.toLowerCase();
  const byLabel = Object.entries(FONT_FAMILIES).find(([, cfg]) => cfg.label.toLowerCase() === lower);
  if (byLabel) return byLabel[0];
  return null;
}
