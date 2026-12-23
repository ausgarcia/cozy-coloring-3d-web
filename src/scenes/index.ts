import type { SceneDefinition } from '../types';
import { bakeryCounterScene } from './bakeryCounter';
import { cozyStudyScene } from './cozyStudy';
import { teahouseGardenScene } from './teahouseGarden';

export const SCENES: SceneDefinition[] = [
  cozyStudyScene,
  teahouseGardenScene,
  bakeryCounterScene,
];

export function getSceneById(id: string): SceneDefinition | undefined {
  return SCENES.find((s) => s.id === id);
}
