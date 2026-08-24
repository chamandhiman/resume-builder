import { FONT_FAMILIES, type FontFamilyKey } from '../config/fonts';

export interface FontConfig {
  id: FontFamilyKey;
  family: string;
  googleFamily: string;
  weights: number[];
  category?: string;
  css: string;
}

export const fontRegistry: FontConfig[] = Object.entries(FONT_FAMILIES).map(([id, cfg]) => ({
  id: id as FontFamilyKey,
  family: cfg.label,
  googleFamily: cfg.googleFamily,
  weights: [400, 500, 600, 700],
  category: id === 'merriweather' || id === 'playfair-display' ? 'Serif' : 'Sans Serif',
  css: cfg.css,
}));

export const fontFamilyLabels: Record<string, string> = fontRegistry.reduce((acc, font) => {
  acc[font.id] = font.family;
  return acc;
}, {} as Record<string, string>);

export function getFontConfig(id: string): FontConfig | undefined {
  return fontRegistry.find((f) => f.id === id || f.family === id);
}

export function getGoogleFontUrl(families: string[]): string {
  const uniqueFamilies = Array.from(new Set(families));
  const weights = [400, 500, 600, 700];
  const parts = uniqueFamilies.map((family) => {
    const config = getFontConfig(family);
    const name = config?.googleFamily || family.replace(/ /g, '+');
    const w = config?.weights || weights;
    return `${name}:wght@${w.join(';')}`;
  });
  return `https://fonts.googleapis.com/css2?${parts.map((p) => `${p}`).join('&')}&display=swap`;
}

export function getFontWeights(family: string): number[] {
  const config = getFontConfig(family);
  return config?.weights || [400, 500, 600, 700];
}

const loadedFontLinks = new Set<string>();

export async function loadFont(family: string): Promise<void> {
  const config = getFontConfig(family);
  if (!config) return;

  const url = getGoogleFontUrl([family]);
  if (loadedFontLinks.has(url)) {
    await document.fonts.load(`16px ${config.family}`);
    await document.fonts.ready;
    return;
  }

  return new Promise((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = url;
    link.onload = () => {
      loadedFontLinks.add(url);
      document.fonts.load(`16px ${config.family}`).then(() => document.fonts.ready).then(() => resolve()).catch(() => resolve());
    };
    link.onerror = () => {
      loadedFontLinks.add(url);
      document.fonts.load(`16px ${config.family}`).then(() => document.fonts.ready).then(() => resolve()).catch(() => resolve());
    };
    document.head.appendChild(link);
  });
}

export async function loadFonts(families: string[]): Promise<void> {
  const unique = Array.from(new Set(families));
  await Promise.all(unique.map((family) => loadFont(family)));
  await document.fonts.ready;
}
