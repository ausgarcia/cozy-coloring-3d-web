import * as THREE from 'three';
import type { ColorableObjectMeta, LightingSettings, SceneDefinition } from '../types';
import { box, cone, createSceneBuilder, cylinder, sphere } from './geometryHelpers';

export interface SceneKitBuilder {
  part: (
    id: string,
    label: string,
    category: string,
    clay: string,
    buildFn: (m: THREE.MeshStandardMaterial) => THREE.Object3D | THREE.Object3D[],
    opts?: { roughness?: number; metalness?: number }
  ) => void;
  bulb: (pos: [number, number, number], radius?: number, color?: string) => void;
  raw: (obj: THREE.Object3D) => void;
}

export interface DefineSceneConfig {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  previewGradient: [string, string];
  accentLightPosition: [number, number, number];
  defaultLighting: LightingSettings;
  populate: (s: SceneKitBuilder) => void;
}

export function defineScene(cfg: DefineSceneConfig): SceneDefinition {
  // Dry-run metadata collection (no GPU allocation)
  const collectedMeta: ColorableObjectMeta[] = [];
  const dryBuilder: SceneKitBuilder = {
    part(id, label, category, clay, _fn, opts) {
      collectedMeta.push({
        id,
        label,
        category,
        defaultClayColor: clay,
        roughness: opts?.roughness,
        metalness: opts?.metalness,
      });
    },
    bulb() {},
    raw() {},
  };
  cfg.populate(dryBuilder);

  return {
    id: cfg.id,
    name: cfg.name,
    subtitle: cfg.subtitle,
    description: cfg.description,
    previewGradient: cfg.previewGradient,
    accentLightPosition: cfg.accentLightPosition,
    defaultLighting: cfg.defaultLighting,
    objects: collectedMeta,
    build() {
      const { root, objects, addColorable } = createSceneBuilder();
      let lampBulbMaterial: THREE.MeshStandardMaterial | undefined;

      const realBuilder: SceneKitBuilder = {
        part(id, label, category, clay, buildFn, opts) {
          addColorable(
            {
              id,
              label,
              category,
              defaultClayColor: clay,
              roughness: opts?.roughness,
              metalness: opts?.metalness,
            },
            buildFn
          );
        },
        bulb(pos, radius = 0.14, color = cfg.defaultLighting.accentColor) {
          if (!lampBulbMaterial) {
            lampBulbMaterial = new THREE.MeshStandardMaterial({
              color: new THREE.Color('#fff5e0'),
              emissive: new THREE.Color(color),
              emissiveIntensity: 1.5,
              roughness: 0.2,
            });
          }
          const mesh = sphere(radius, lampBulbMaterial, pos);
          root.add(mesh);
        },
        raw(obj) {
          root.add(obj);
        },
      };

      cfg.populate(realBuilder);
      return { root, objects, lampBulbMaterial };
    },
  };
}

/** Helper to build a standard isometric cutaway room shell (floor, left wall, back wall, baseboard) */
export function addCutawayWalls(
  s: SceneKitBuilder,
  opts?: {
    floorLabel?: string;
    wallHeight?: number;
    leftLabel?: string;
    backLabel?: string;
    trimLabel?: string;
  }
) {
  const h = opts?.wallHeight ?? 3.6;
  s.part('floor', opts?.floorLabel ?? 'Floor', 'Room', '#e6dfd5', (m) => [
    box(5.4, 0.36, 5.4, m, [0, -0.18, 0]),
  ], { roughness: 0.85 });

  s.part('wall-left', opts?.leftLabel ?? 'Left Wall', 'Room', '#f2ede6', (m) => [
    box(0.3, h, 5.4, m, [-2.55, h / 2, 0]),
  ], { roughness: 0.9 });

  s.part('wall-back', opts?.backLabel ?? 'Back Wall', 'Room', '#eee8df', (m) => [
    box(5.4, h, 0.3, m, [0, h / 2, -2.55]),
  ], { roughness: 0.9 });

  s.part('baseboard', opts?.trimLabel ?? 'Baseboard Trim', 'Room', '#e2d9cd', (m) => [
    box(0.08, 0.22, 5.12, m, [-2.37, 0.11, 0.1]),
    box(5.12, 0.22, 0.08, m, [0.1, 0.11, -2.37]),
  ], { roughness: 0.72 });
}

/** Helper to build a cute multi-leaf potted plant */
export function makePlantParts(
  x: number,
  y: number,
  z: number,
  scale = 1
): {
  pot: (m: THREE.Material) => THREE.Object3D[];
  leaves: (m: THREE.Material) => THREE.Object3D[];
} {
  return {
    pot: (m) => [
      cylinder(0.34 * scale, 0.24 * scale, 0.46 * scale, 16, m, [x, y + 0.23 * scale, z]),
      cylinder(0.38 * scale, 0.36 * scale, 0.08 * scale, 16, m, [x, y + 0.46 * scale, z]),
    ],
    leaves: (m) => [
      sphere(0.28 * scale, m, [x, y + 0.72 * scale, z], [1.1, 0.9, 1.1]),
      sphere(0.24 * scale, m, [x - 0.24 * scale, y + 0.66 * scale, z + 0.12 * scale], [1.2, 0.7, 0.9]),
      sphere(0.24 * scale, m, [x + 0.24 * scale, y + 0.68 * scale, z - 0.1 * scale], [1.1, 0.75, 1.0]),
      sphere(0.22 * scale, m, [x + 0.05 * scale, y + 0.92 * scale, z + 0.14 * scale], [0.9, 1.1, 0.9]),
      cone(0.18 * scale, 0.36 * scale, 8, m, [x - 0.12 * scale, y + 0.88 * scale, z - 0.14 * scale], [0.3, 0, 0.25]),
    ],
  };
}
