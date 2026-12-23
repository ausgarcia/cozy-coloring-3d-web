import type { SceneDefinition } from '../types';
import { bakeryCounterScene } from './bakeryCounter';
import { cozyStudyScene } from './cozyStudy';
import { COZY_HOMES_SCENES } from './packCozyHomes';
import { OUTDOOR_ESCAPES_SCENES } from './packOutdoorEscapes';
import { TOWN_SHOPS_SCENES } from './packTownShops';
import { WHIMSICAL_SPACES_SCENES } from './packWhimsicalSpaces';
import { teahouseGardenScene } from './teahouseGarden';

export const SCENES: SceneDefinition[] = [
  cozyStudyScene,
  teahouseGardenScene,
  bakeryCounterScene,
  ...COZY_HOMES_SCENES,
  ...TOWN_SHOPS_SCENES,
  ...OUTDOOR_ESCAPES_SCENES,
  ...WHIMSICAL_SPACES_SCENES,
];

export function getSceneById(id: string): SceneDefinition | undefined {
  return SCENES.find((s) => s.id === id);
}
