import { Preferences } from '@capacitor/preferences';
import type { LightingSettings, SceneDefinition, SceneProgress } from './types';

const STORAGE_KEY = 'cozy-coloring-3d:progress:v1';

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
      return;
    }
    const localRaw = localStorage.getItem(STORAGE_KEY);
    if (localRaw) {
      await Preferences.set({ key: STORAGE_KEY, value: localRaw });
    }
  } catch {
    // Fall back gracefully to localStorage on web / restricted environments
  }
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
