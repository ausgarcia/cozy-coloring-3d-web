import { Preferences } from '@capacitor/preferences';
import type { LightingSettings, SceneDefinition, SceneProgress } from './types';

const STORAGE_KEY = 'cozy-coloring-3d:progress:v1';
const RECENT_COLORS_KEY = 'cozy-coloring-3d:recent-colors:v1';
const MAX_RECENT_COLORS = 10;

type ProgressStore = Record<string, SceneProgress>;

/**
 * Hydrate synchronous localStorage cache from native Android SharedPreferences
 * (via @capacitor/preferences), or migrate existing localStorage data up to native storage.
 */
export async function hydrateProgressStorage(): Promise<void> {
  try {
    const { value: nativeRaw } = await Preferences.get({ key: STORAGE_KEY });
    if (nativeRaw) {
      localStorage.setItem(STORAGE_KEY, nativeRaw);
    } else {
      const localRaw = localStorage.getItem(STORAGE_KEY);
      if (localRaw) {
        await Preferences.set({ key: STORAGE_KEY, value: localRaw });
      }
    }

    const { value: nativeRecent } = await Preferences.get({ key: RECENT_COLORS_KEY });
    if (nativeRecent) {
      localStorage.setItem(RECENT_COLORS_KEY, nativeRecent);
    } else {
      const localRecent = localStorage.getItem(RECENT_COLORS_KEY);
      if (localRecent) {
        await Preferences.set({ key: RECENT_COLORS_KEY, value: localRecent });
      }
    }
  } catch {
    // Fall back gracefully to localStorage on web / restricted environments
  }
}

export function loadRecentColors(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_COLORS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((c): c is string => typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c))
      .slice(0, MAX_RECENT_COLORS);
  } catch {
    return [];
  }
}

export function saveRecentColors(colors: string[]): void {
  const trimmed = colors.slice(0, MAX_RECENT_COLORS);
  const serialized = JSON.stringify(trimmed);
  try {
    localStorage.setItem(RECENT_COLORS_KEY, serialized);
  } catch {
    // Ignore storage quota / private mode errors
  }
  void Preferences.set({ key: RECENT_COLORS_KEY, value: serialized }).catch(() => {
    // Ignore native preference write errors
  });
}

function readStore(): ProgressStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object') {
      return parsed as ProgressStore;
    }
    return {};
  } catch {
    return {};
  }
}

function writeStore(store: ProgressStore): void {
  const serialized = JSON.stringify(store);
  try {
    localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota / private mode errors
  }
  void Preferences.set({ key: STORAGE_KEY, value: serialized }).catch(() => {
    // Ignore native preference write errors in non-supported environments
  });
}

const OLD_LIGHT_BACKDROPS = new Set(['#f3ece2', '#efe9e4', '#f5ede4', '#f2dfd0', '#eae3f5']);

export function loadSceneProgress(scene: SceneDefinition): SceneProgress {
  const store = readStore();
  const saved = store[scene.id];
  if (!saved) {
    return {
      colors: {},
      lighting: { ...scene.defaultLighting },
      updatedAt: 0,
    };
  }
  const mergedLighting = { ...scene.defaultLighting, ...(saved.lighting ?? {}) };
  if (OLD_LIGHT_BACKDROPS.has(mergedLighting.backdropColor.toLowerCase())) {
    mergedLighting.backdropColor = scene.defaultLighting.backdropColor;
  }
  return {
    colors: saved.colors ?? {},
    lighting: mergedLighting,
    updatedAt: saved.updatedAt ?? 0,
  };
}

export function saveSceneProgress(
  sceneId: string,
  colors: Record<string, string>,
  lighting: LightingSettings
): void {
  const store = readStore();
  store[sceneId] = {
    colors,
    lighting,
    updatedAt: Date.now(),
  };
  writeStore(store);
}

export function getCompletionStats(scene: SceneDefinition, colors: Record<string, string>) {
  const total = scene.objects.length;
  const colored = scene.objects.filter((obj) => Boolean(colors[obj.id])).length;
  const percent = total === 0 ? 0 : Math.round((colored / total) * 100);
  return { colored, total, percent };
}
