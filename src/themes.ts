export type UiThemeId = 'pine' | 'indigo' | 'cocoa' | 'plum';

export interface UiThemeMeta {
  id: UiThemeId;
  name: string;
  fullName: string;
  tagline: string;
  swatch: [string, string];
}

export const UI_THEMES: UiThemeMeta[] = [
  {
    id: 'pine',
    name: 'Pine',
    fullName: 'Pine & Peach',
    tagline: 'Deep forest-pine felt with cream thread & warm peach accents',
    swatch: ['#f3b58e', '#1c2c2b'],
  },
  {
    id: 'indigo',
    name: 'Indigo',
    fullName: 'Midnight & Honey',
    tagline: 'Starry twilight-indigo felt with butter-honey thread & accents',
    swatch: ['#f6c677', '#1a2038'],
  },
  {
    id: 'cocoa',
    name: 'Cocoa',
    fullName: 'Cocoa & Sage',
    tagline: 'Warm espresso-cocoa felt with oat thread & soft sage-mint accents',
    swatch: ['#9cd8b8', '#29201d'],
  },
  {
    id: 'plum',
    name: 'Plum',
    fullName: 'Plum & Sky',
    tagline: 'Cozy mulberry-slate felt with pearl thread & soft sky-blue accents',
    swatch: ['#8ecae6', '#251e35'],
  },
];

const THEME_STORAGE_KEY = 'cozy-coloring-3d:ui-theme:v3';

export function getInitialTheme(): UiThemeId {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get('theme');
    if (
      fromQuery === 'pine' ||
      fromQuery === 'indigo' ||
      fromQuery === 'cocoa' ||
      fromQuery === 'plum'
    ) {
      return fromQuery;
    }
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (
      saved === 'pine' ||
      saved === 'indigo' ||
      saved === 'cocoa' ||
      saved === 'plum'
    ) {
      return saved;
    }
  } catch {
    // ignore
  }
  return 'indigo';
}

export function saveTheme(theme: UiThemeId): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // ignore
  }
}
