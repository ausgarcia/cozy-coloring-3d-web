import * as THREE from 'three';
import type { ColorableObjectMeta, LightingSettings, SceneDefinition } from '../types';
import { box, cone, createSceneBuilder, cylinder, sphere, torus } from './geometryHelpers';

export interface SceneKitBuilder {
  part: (
    id: string,
    label: string,
    category: string,
    clay: string,
    buildFn: (m: THREE.MeshStandardMaterial) => THREE.Object3D | THREE.Object3D[],
    opts?: { roughness?: number; metalness?: number; opacity?: number }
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
  accentLightPositions?: [number, number, number][];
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
        opacity: opts?.opacity,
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
    accentLightPositions: cfg.accentLightPositions,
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
              opacity: opts?.opacity,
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
          mesh.castShadow = false;
          mesh.receiveShadow = false;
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

export interface WallWindowCutout {
  /** Center along the wall axis (Z for left wall, X for back wall) */
  center: number;
  /** Opening width along the wall axis */
  width: number;
  /** Vertical center of the opening */
  yCenter: number;
  /** Opening height */
  height: number;
}

/** Build a 4-piece pierced wall slab with a true cut-through rectangular opening */
export function buildPiercedWall(
  axis: 'left' | 'back',
  wallHeight: number,
  m: THREE.Material,
  cutout?: WallWindowCutout
): THREE.Object3D[] {
  const minPos = -2.7;
  const maxPos = 2.7;
  const thickness = 0.3;
  const fixedCoord = -2.55;

  if (!cutout) {
    return axis === 'left'
      ? [box(thickness, wallHeight, maxPos - minPos, m, [fixedCoord, wallHeight / 2, 0])]
      : [box(maxPos - minPos, wallHeight, thickness, m, [0, wallHeight / 2, fixedCoord])];
  }

  const cMin = cutout.center - cutout.width / 2;
  const cMax = cutout.center + cutout.width / 2;
  const yMin = cutout.yCenter - cutout.height / 2;
  const yMax = cutout.yCenter + cutout.height / 2;
  const parts: THREE.Object3D[] = [];

  const addSlab = (a0: number, a1: number, b0: number, b1: number) => {
    const w = a1 - a0;
    const h = b1 - b0;
    if (w <= 0.01 || h <= 0.01) return;
    const ac = (a0 + a1) / 2;
    const bc = (b0 + b1) / 2;
    if (axis === 'left') {
      parts.push(box(thickness, h, w, m, [fixedCoord, bc, ac]));
    } else {
      parts.push(box(w, h, thickness, m, [ac, bc, fixedCoord]));
    }
  };

  // Below sill & above lintel spanning full wall length
  addSlab(minPos, maxPos, 0, yMin);
  addSlab(minPos, maxPos, yMax, wallHeight);
  // Left & right jamb slabs flanking the opening
  addSlab(minPos, cMin, yMin, yMax);
  addSlab(cMax, maxPos, yMin, yMax);
  return parts;
}

/** Build a hollow 4-sided 3D window frame (+ optional mullions) wrapping a wall opening */
export function makeWindowFrame(
  axis: 'left' | 'back',
  cutout: WallWindowCutout,
  m: THREE.Material,
  opts?: { mullions?: boolean; frameThick?: number; sillExtra?: number }
): THREE.Object3D[] {
  const ft = opts?.frameThick ?? 0.11;
  const depth = 0.36;
  const sillDepth = depth + (opts?.sillExtra ?? 0.08);
  const fixedCoord = -2.55;
  const { center, width, yCenter, height } = cutout;
  const yTop = yCenter + height / 2;
  const yBot = yCenter - height / 2;
  const cLeft = center - width / 2;
  const cRight = center + width / 2;
  const parts: THREE.Object3D[] = [];

  if (axis === 'left') {
    // Top header, bottom sill, left & right jambs
    parts.push(box(depth, ft, width + ft * 2, m, [fixedCoord, yTop + ft / 2, center]));
    parts.push(box(sillDepth, ft * 1.15, width + ft * 2.4, m, [fixedCoord + 0.03, yBot - ft / 2, center]));
    parts.push(box(depth, height, ft, m, [fixedCoord, yCenter, cLeft - ft / 2]));
    parts.push(box(depth, height, ft, m, [fixedCoord, yCenter, cRight + ft / 2]));
    if (opts?.mullions !== false) {
      parts.push(box(0.08, height, 0.06, m, [fixedCoord, yCenter, center]));
      parts.push(box(0.08, 0.06, width, m, [fixedCoord, yCenter, center]));
    }
  } else {
    parts.push(box(width + ft * 2, ft, depth, m, [center, yTop + ft / 2, fixedCoord]));
    parts.push(box(width + ft * 2.4, ft * 1.15, sillDepth, m, [center, yBot - ft / 2, fixedCoord + 0.03]));
    parts.push(box(ft, height, depth, m, [cLeft - ft / 2, yCenter, fixedCoord]));
    parts.push(box(ft, height, depth, m, [cRight + ft / 2, yCenter, fixedCoord]));
    if (opts?.mullions !== false) {
      parts.push(box(0.06, height, 0.08, m, [center, yCenter, fixedCoord]));
      parts.push(box(width, 0.06, 0.08, m, [center, yCenter, fixedCoord]));
    }
  }
  return parts;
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
    leftWindow?: WallWindowCutout;
    backWindow?: WallWindowCutout;
  }
) {
  const h = opts?.wallHeight ?? 3.6;
  s.part('floor', opts?.floorLabel ?? 'Floor', 'Room', '#e6dfd5', (m) => [
    box(5.4, 0.36, 5.4, m, [0, -0.18, 0]),
  ], { roughness: 0.85 });

  s.part(
    'wall-left',
    opts?.leftLabel ?? 'Left Wall',
    'Room',
    '#f2ede6',
    (m) => buildPiercedWall('left', h, m, opts?.leftWindow),
    { roughness: 0.9 }
  );

  s.part(
    'wall-back',
    opts?.backLabel ?? 'Back Wall',
    'Room',
    '#eee8df',
    (m) => buildPiercedWall('back', h, m, opts?.backWindow),
    { roughness: 0.9 }
  );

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

export type CatPose = 'curled' | 'sitting' | 'loaf' | 'perched' | 'pawing' | 'lounging';

/**
 * Helper to build a detailed sculpted cat (body, haunches, chest ruff, paws,
 * sculpted head with cheeks, nose, whiskers, angled ears, collar+bell, and
 * smooth curved TubeGeometry tail) standing/resting with its base at y=0 in local space.
 */
export function makeDetailedCat(
  pose: CatPose,
  pos: [number, number, number],
  rotY: number,
  scale: number,
  m: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(...pos);
  g.rotation.y = rotY;
  g.scale.setScalar(scale);

  const addTail = (pts: [number, number, number][], radius = 0.042) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const tailGeo = new THREE.TubeGeometry(curve, 22, radius, 10, false);
    g.add(new THREE.Mesh(tailGeo, m));
    const last = pts[pts.length - 1];
    g.add(sphere(radius * 1.05, m, last));
  };

  const buildHead = (
    hx: number,
    hy: number,
    hz: number,
    yaw = 0,
    pitch = 0,
    roll = 0
  ) => {
    const h = new THREE.Group();
    h.position.set(hx, hy, hz);
    h.rotation.set(pitch, yaw, roll);

    // Cranium (slightly wider than deep, soft feline taper)
    h.add(sphere(0.165, m, [0, 0, 0], [1.06, 0.94, 1.02]));
    // Cheek puffs / whisker pads (+X is forward)
    h.add(sphere(0.068, m, [0.125, -0.036, 0.052], [0.95, 0.85, 1.0]));
    h.add(sphere(0.068, m, [0.125, -0.036, -0.052], [0.95, 0.85, 1.0]));
    // Chin & bridge of nose
    h.add(sphere(0.045, m, [0.125, -0.072, 0], [0.9, 0.72, 0.95]));
    h.add(sphere(0.026, m, [0.175, -0.014, 0], [0.85, 0.75, 1.15]));
    // Gentle brow / eye ridges
    h.add(sphere(0.022, m, [0.138, 0.036, 0.068], [0.7, 0.85, 0.85]));
    h.add(sphere(0.022, m, [0.138, 0.036, -0.068], [0.7, 0.85, 0.85]));

    // Pointed triangular ears angled slightly outward & forward
    const earL = cone(0.062, 0.145, 4, m, [0.01, 0.155, 0.095], [0.22, 0.35, -0.12]);
    earL.scale.set(0.75, 1.0, 1.05);
    const earR = cone(0.062, 0.145, 4, m, [0.01, 0.155, -0.095], [-0.22, -0.35, -0.12]);
    earR.scale.set(0.75, 1.0, 1.05);
    h.add(earL, earR);

    // Delicate whiskers (2 per cheek)
    h.add(
      cylinder(0.005, 0.004, 0.15, 6, m, [0.14, -0.032, 0.135], [Math.PI / 2 - 0.12, 0.18, 0]),
      cylinder(0.005, 0.004, 0.14, 6, m, [0.14, -0.052, 0.13], [Math.PI / 2 + 0.14, 0.12, 0]),
      cylinder(0.005, 0.004, 0.15, 6, m, [0.14, -0.032, -0.135], [Math.PI / 2 + 0.12, -0.18, 0]),
      cylinder(0.005, 0.004, 0.14, 6, m, [0.14, -0.052, -0.13], [Math.PI / 2 - 0.14, -0.12, 0])
    );

    g.add(h);
  };

  if (pose === 'curled') {
    // Plump curled-up sleeping torso + rear haunch + shoulder
    g.add(
      sphere(0.27, m, [-0.04, 0.14, -0.02], [1.22, 0.62, 0.98]),
      sphere(0.18, m, [-0.22, 0.13, 0.04], [1.05, 0.72, 1.02]),
      sphere(0.16, m, [0.16, 0.12, -0.05], [1.05, 0.74, 0.96]),
      // Tucked front paws resting under chin
      sphere(0.068, m, [0.3, 0.048, 0.02], [1.35, 0.65, 0.85]),
      sphere(0.068, m, [0.27, 0.048, 0.12], [1.35, 0.65, 0.85]),
      // Collar & bell
      torus(0.12, 0.018, m, [0.21, 0.165, 0.05], [Math.PI / 2 + 0.3, 0.2, 0]),
      sphere(0.028, m, [0.31, 0.12, 0.08])
    );
    // Cozy resting head tilted gently onto paws
    buildHead(0.26, 0.21, 0.09, -0.35, 0.18, -0.22);
    // Long fluffy tail curling around the front of the body
    addTail([
      [-0.31, 0.08, -0.06],
      [-0.36, 0.065, 0.16],
      [-0.16, 0.055, 0.31],
      [0.1, 0.052, 0.3],
      [0.24, 0.055, 0.22],
    ], 0.044);
  } else if (pose === 'sitting') {
    // Upright seated feline posture (teardrop torso + haunches + chest ruff + front legs)
    g.add(
      sphere(0.21, m, [-0.05, 0.18, 0], [1.05, 1.05, 0.94]),
      sphere(0.165, m, [0.02, 0.33, 0], [0.95, 1.1, 0.86]),
      // Soft chest ruff
      sphere(0.115, m, [0.12, 0.31, 0], [0.85, 0.95, 0.88]),
      // Tucked hind haunches
      sphere(0.125, m, [-0.06, 0.13, 0.135], [1.15, 0.9, 0.68]),
      sphere(0.125, m, [-0.06, 0.13, -0.135], [1.15, 0.9, 0.68]),
      // Hind feet peeking forward
      sphere(0.052, m, [0.04, 0.038, 0.145], [1.3, 0.65, 0.85]),
      sphere(0.052, m, [0.04, 0.038, -0.145], [1.3, 0.65, 0.85]),
      // Two upright front legs + neat rounded paws
      cylinder(0.046, 0.038, 0.27, 10, m, [0.135, 0.15, 0.068], [0, 0, -0.06]),
      cylinder(0.046, 0.038, 0.27, 10, m, [0.135, 0.15, -0.068], [0, 0, -0.06]),
      sphere(0.048, m, [0.165, 0.036, 0.068], [1.3, 0.7, 0.92]),
      sphere(0.048, m, [0.165, 0.036, -0.068], [1.3, 0.7, 0.92]),
      // Collar & bell
      torus(0.115, 0.018, m, [0.06, 0.44, 0], [Math.PI / 2 - 0.18, 0, 0]),
      sphere(0.028, m, [0.17, 0.415, 0])
    );
    // Alert head tilted curiously down into the room
    buildHead(0.09, 0.55, 0, 0.12, 0.06, -0.12);
    // Expressive curled S-tail sweeping around one side and up at the tip
    addTail([
      [-0.22, 0.08, 0],
      [-0.31, 0.1, 0.14],
      [-0.22, 0.16, 0.28],
      [-0.08, 0.28, 0.29],
      [-0.04, 0.38, 0.22],
    ], 0.038);
  } else if (pose === 'perched') {
    // Sleek perched watcher: graceful tapered seated body, neat paws, tail draping over the perch edge
    g.add(
      sphere(0.185, m, [-0.04, 0.165, 0], [0.98, 1.05, 0.88]),
      sphere(0.135, m, [0.02, 0.31, 0], [0.9, 1.12, 0.82]),
      // Tucked hind haunches
      sphere(0.11, m, [-0.05, 0.12, 0.115], [1.15, 0.86, 0.62]),
      sphere(0.11, m, [-0.05, 0.12, -0.115], [1.15, 0.86, 0.62]),
      // Two sleek front legs + rounded paws
      cylinder(0.038, 0.033, 0.25, 10, m, [0.115, 0.135, 0.055], [0, 0, -0.05]),
      cylinder(0.038, 0.033, 0.25, 10, m, [0.115, 0.135, -0.055], [0, 0, -0.05]),
      sphere(0.044, m, [0.145, 0.032, 0.055], [1.28, 0.68, 0.9]),
      sphere(0.044, m, [0.145, 0.032, -0.055], [1.28, 0.68, 0.9]),
      // Collar & bell
      torus(0.098, 0.015, m, [0.045, 0.41, 0], [Math.PI / 2 - 0.14, 0, 0]),
      sphere(0.024, m, [0.14, 0.39, 0])
    );
    buildHead(0.065, 0.515, 0, 0.08, 0.08, -0.1);
    // Graceful tail sweeping around and draping DOWN over the circular perch rim
    addTail([
      [-0.19, 0.075, 0],
      [-0.25, 0.06, 0.14],
      [-0.12, 0.045, 0.32],
      [0.06, -0.02, 0.4],
      [0.14, -0.18, 0.43],
      [0.16, -0.34, 0.41],
    ], 0.034);
  } else if (pose === 'pawing') {
    // Playful kitty perched upright with one front paw lifted happily & high curved question-mark tail
    g.add(
      sphere(0.185, m, [-0.04, 0.165, 0], [0.98, 1.05, 0.88]),
      sphere(0.135, m, [0.02, 0.31, 0], [0.9, 1.12, 0.82]),
      sphere(0.11, m, [-0.05, 0.12, 0.115], [1.15, 0.86, 0.62]),
      sphere(0.11, m, [-0.05, 0.12, -0.115], [1.15, 0.86, 0.62]),
      // Supporting right front leg
      cylinder(0.038, 0.033, 0.25, 10, m, [0.115, 0.135, -0.055], [0, 0, -0.05]),
      sphere(0.044, m, [0.145, 0.032, -0.055], [1.28, 0.68, 0.9]),
      // Playfully raised left front arm & paw waving forward!
      cylinder(0.036, 0.032, 0.24, 10, m, [0.14, 0.31, 0.085], [0.15, 0, -0.85]),
      sphere(0.044, m, [0.24, 0.38, 0.1], [1.1, 0.85, 0.95]),
      // Collar & bell
      torus(0.098, 0.015, m, [0.045, 0.41, 0], [Math.PI / 2 - 0.14, 0, 0]),
      sphere(0.024, m, [0.14, 0.39, 0])
    );
    buildHead(0.065, 0.52, 0.02, 0.22, -0.06, -0.16);
    // Happy upright question-mark tail
    addTail([
      [-0.19, 0.08, 0],
      [-0.27, 0.18, 0.06],
      [-0.26, 0.36, 0.08],
      [-0.2, 0.52, 0.04],
      [-0.11, 0.57, -0.02],
    ], 0.035);
  } else if (pose === 'lounging') {
    // Stretched-out belly lounger with chin on front paws & tail dangling lazily off the perch edge
    g.add(
      sphere(0.22, m, [-0.04, 0.135, 0], [1.45, 0.62, 0.82]),
      sphere(0.14, m, [0.16, 0.13, 0], [0.95, 0.72, 0.82]),
      // Relaxed hind haunches
      sphere(0.115, m, [-0.18, 0.105, 0.11], [1.22, 0.68, 0.62]),
      sphere(0.115, m, [-0.18, 0.105, -0.11], [1.22, 0.68, 0.62]),
      // Outstretched front legs & paws reaching forward
      cylinder(0.036, 0.032, 0.24, 10, m, [0.27, 0.045, 0.065], [0, 0, Math.PI / 2]),
      cylinder(0.036, 0.032, 0.24, 10, m, [0.27, 0.045, -0.065], [0, 0, Math.PI / 2]),
      sphere(0.046, m, [0.39, 0.04, 0.065], [1.3, 0.65, 0.88]),
      sphere(0.046, m, [0.39, 0.04, -0.065], [1.3, 0.65, 0.88]),
      // Collar & bell
      torus(0.105, 0.015, m, [0.21, 0.175, 0], [Math.PI / 2 - 0.35, 0, 0]),
      sphere(0.024, m, [0.31, 0.135, 0])
    );
    // Sleepy head resting low between outstretched front paws
    buildHead(0.28, 0.215, 0, -0.1, 0.12, -0.14);
    // Long lazy tail dangling straight down off the back-side edge of the perch
    addTail([
      [-0.31, 0.09, 0],
      [-0.4, 0.05, 0.08],
      [-0.44, -0.08, 0.14],
      [-0.43, -0.26, 0.16],
      [-0.39, -0.4, 0.15],
    ], 0.035);
  } else {
    // Classic snug 'loaf' posture (rounded back, tucked haunches, neat front paws, curled tail)
    g.add(
      sphere(0.24, m, [-0.03, 0.16, 0], [1.32, 0.76, 0.9]),
      // Rounded shoulder + tucked hind haunches
      sphere(0.16, m, [0.16, 0.155, 0], [0.95, 0.85, 0.88]),
      sphere(0.135, m, [-0.14, 0.12, 0.13], [1.18, 0.75, 0.68]),
      sphere(0.135, m, [-0.14, 0.12, -0.13], [1.18, 0.75, 0.68]),
      // Neat tucked front paws peeking under chest
      sphere(0.056, m, [0.27, 0.042, 0.065], [1.35, 0.65, 0.88]),
      sphere(0.056, m, [0.27, 0.042, -0.065], [1.35, 0.65, 0.88]),
      // Collar & bell
      torus(0.118, 0.018, m, [0.22, 0.24, 0], [Math.PI / 2 - 0.28, 0, 0]),
      sphere(0.028, m, [0.33, 0.205, 0])
    );
    // Cozy alert-sleepy head
    buildHead(0.27, 0.32, 0, -0.15, 0.05, -0.06);
    // Smooth tail wrapped snugly along one flank
    addTail([
      [-0.31, 0.08, 0],
      [-0.35, 0.07, 0.15],
      [-0.18, 0.06, 0.26],
      [0.06, 0.055, 0.25],
      [0.2, 0.055, 0.19],
    ], 0.04);
  }

  return g;
}
