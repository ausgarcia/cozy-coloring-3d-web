import * as THREE from 'three';
import type { ColorableObjectMeta, SceneDefinition } from '../types';
import { box, cone, createSceneBuilder, cylinder, sphere, torus } from './geometryHelpers';

const OBJECTS: ColorableObjectMeta[] = [
  { id: 'floor', label: 'Wood Floor', category: 'Room', defaultClayColor: '#e6dfd5', roughness: 0.85 },
  { id: 'wall-left', label: 'Left Wall', category: 'Room', defaultClayColor: '#f2ede6', roughness: 0.9 },
  { id: 'wall-right', label: 'Right Wall', category: 'Room', defaultClayColor: '#eee8df', roughness: 0.9 },
  { id: 'window-frame', label: 'Window Frame', category: 'Room', defaultClayColor: '#e0d8cc', roughness: 0.72 },
  { id: 'window-sky', label: 'Window Sky', category: 'Room', defaultClayColor: '#dfe5ea', roughness: 0.35 },
  { id: 'rug', label: 'Woven Rug', category: 'Decor', defaultClayColor: '#ece5da', roughness: 0.95 },
  { id: 'desk', label: 'Study Desk', category: 'Furniture', defaultClayColor: '#e4dcd0', roughness: 0.75 },
  { id: 'desk-chair', label: 'Desk Chair', category: 'Furniture', defaultClayColor: '#dfd7cb', roughness: 0.78 },
  { id: 'laptop', label: 'Laptop', category: 'Props', defaultClayColor: '#e8e4de', roughness: 0.45, metalness: 0.15 },
  { id: 'lamp-base', label: 'Desk Lamp Base', category: 'Lighting', defaultClayColor: '#dcd4c8', roughness: 0.5, metalness: 0.2 },
  { id: 'lamp-shade', label: 'Desk Lamp Shade', category: 'Lighting', defaultClayColor: '#f3ede3', roughness: 0.65 },
  { id: 'bookshelf', label: 'Bookshelf', category: 'Furniture', defaultClayColor: '#e3dad0', roughness: 0.78 },
  { id: 'books-top', label: 'Top Shelf Books', category: 'Props', defaultClayColor: '#ebe3d7', roughness: 0.82 },
  { id: 'books-bottom', label: 'Lower Shelf Books', category: 'Props', defaultClayColor: '#e0d7ca', roughness: 0.82 },
  { id: 'armchair', label: 'Cozy Armchair', category: 'Furniture', defaultClayColor: '#eae2d6', roughness: 0.88 },
  { id: 'pillow', label: 'Throw Pillow', category: 'Decor', defaultClayColor: '#f4eee6', roughness: 0.92 },
  { id: 'planter', label: 'Ceramic Planter', category: 'Plants', defaultClayColor: '#e5ddd1', roughness: 0.6 },
  { id: 'plant-leaves', label: 'Monstera Leaves', category: 'Plants', defaultClayColor: '#e1e5dc', roughness: 0.72 },
  { id: 'mug', label: 'Coffee Mug', category: 'Props', defaultClayColor: '#f0eae1', roughness: 0.42 },
  { id: 'cat', label: 'Sleeping Cat', category: 'Friends', defaultClayColor: '#ede6dc', roughness: 0.85 },
];

export const cozyStudyScene: SceneDefinition = {
  id: 'cozy-study',
  name: 'Cozy Study',
  subtitle: 'Desk, bookshelf & sleeping cat',
  description: 'A quiet corner studio with a sunlit window, warm desk lamp, leafy monstera, and a curled-up cat.',
  previewGradient: ['#f5dcc8', '#d7e3d4'],
  accentLightPosition: [-1.45, 2.02, -1.65],
  defaultLighting: {
    ambientColor: '#fff5e6',
    ambientIntensity: 0.72,
    sunColor: '#fff0d6',
    sunIntensity: 1.35,
    sunAzimuth: 42,
    sunElevation: 56,
    accentColor: '#ffca7a',
    accentIntensity: 1.6,
    accentEnabled: true,
    backdropColor: '#121524',
  },
  objects: OBJECTS,
  build() {
    const { root, objects, addColorable } = createSceneBuilder();
    const metaById = Object.fromEntries(OBJECTS.map((o) => [o.id, o]));

    // Room floor & diorama base
    addColorable(metaById['floor'], (m) => [
      box(5.4, 0.36, 5.4, m, [0, -0.18, 0]),
    ]);

    // Left wall (along x = -2.55)
    addColorable(metaById['wall-left'], (m) => [
      box(0.3, 3.6, 5.4, m, [-2.55, 1.8, 0]),
    ]);

    // Right back wall (along z = -2.55)
    addColorable(metaById['wall-right'], (m) => [
      box(5.1, 3.6, 0.3, m, [0.15, 1.8, -2.55]),
    ]);

    // Window on back-right wall
    addColorable(metaById['window-frame'], (m) => [
      box(1.9, 0.12, 0.16, m, [0.65, 2.85, -2.36]),
      box(1.9, 0.14, 0.22, m, [0.65, 1.35, -2.34]),
      box(0.12, 1.5, 0.16, m, [-0.24, 2.1, -2.36]),
      box(0.12, 1.5, 0.16, m, [1.54, 2.1, -2.36]),
      box(0.08, 1.44, 0.12, m, [0.65, 2.1, -2.36]),
      box(1.72, 0.08, 0.12, m, [0.65, 2.12, -2.36]),
    ]);

    addColorable(metaById['window-sky'], (m) => [
      box(1.7, 1.4, 0.06, m, [0.65, 2.1, -2.39]),
    ]);

    // Woven Rug
    addColorable(metaById['rug'], (m) => [
      cylinder(1.55, 1.58, 0.05, 36, m, [0.35, 0.025, 0.45]),
    ]);

    // Study Desk (along back-right/left corner)
    addColorable(metaById['desk'], (m) => [
      box(2.3, 0.12, 1.05, m, [-0.95, 1.12, -1.78]),
      box(0.1, 1.08, 0.9, m, [-2.0, 0.54, -1.78]),
      box(0.58, 1.08, 0.92, m, [-0.14, 0.54, -1.78]),
      box(0.46, 0.24, 0.04, m, [-0.14, 0.84, -1.31]),
      box(0.46, 0.24, 0.04, m, [-0.14, 0.52, -1.31]),
      box(0.46, 0.24, 0.04, m, [-0.14, 0.2, -1.31]),
    ]);

    // Desk Chair
    addColorable(metaById['desk-chair'], (m) => [
      box(0.76, 0.1, 0.72, m, [-1.15, 0.68, -0.78]),
      box(0.76, 0.68, 0.1, m, [-1.15, 1.06, -0.45]),
      cylinder(0.04, 0.04, 0.66, 12, m, [-1.46, 0.33, -1.08]),
      cylinder(0.04, 0.04, 0.66, 12, m, [-0.84, 0.33, -1.08]),
      cylinder(0.04, 0.04, 0.66, 12, m, [-1.46, 0.33, -0.48]),
      cylinder(0.04, 0.04, 0.66, 12, m, [-0.84, 0.33, -0.48]),
    ]);

    // Laptop on desk
    addColorable(metaById['laptop'], (m) => [
      box(0.74, 0.04, 0.5, m, [-0.95, 1.2, -1.68]),
      box(0.74, 0.48, 0.04, m, [-0.95, 1.43, -1.95], [-0.22, 0, 0]),
    ]);

    // Desk Lamp Base + Arm
    addColorable(metaById['lamp-base'], (m) => [
      cylinder(0.18, 0.22, 0.07, 20, m, [-1.72, 1.21, -1.85]),
      cylinder(0.03, 0.03, 0.56, 12, m, [-1.72, 1.5, -1.85], [0, 0, -0.18]),
      cylinder(0.028, 0.028, 0.42, 12, m, [-1.56, 1.9, -1.78], [0.2, 0, -0.7]),
    ]);

    // Desk Lamp Shade
    addColorable(metaById['lamp-shade'], (m) => [
      cone(0.24, 0.28, 20, m, [-1.45, 2.04, -1.68], [0.18, 0, -0.25]),
    ]);

    // Glowing lamp bulb (synced to accent light)
    const lampBulbMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#fff5dc'),
      emissive: new THREE.Color('#ffca7a'),
      emissiveIntensity: 1.4,
      roughness: 0.2,
    });
    const bulb = sphere(0.075, lampBulbMaterial, [-1.45, 1.95, -1.67]);
    bulb.castShadow = false;
    root.add(bulb);

    // Coffee Mug on desk
    addColorable(metaById['mug'], (m) => [
      cylinder(0.095, 0.085, 0.19, 18, m, [-0.28, 1.28, -1.52]),
      torus(0.06, 0.018, m, [-0.18, 1.28, -1.52], [0, 0, Math.PI / 2]),
    ]);

    // Bookshelf against left wall
    addColorable(metaById['bookshelf'], (m) => [
      box(0.58, 2.35, 1.55, m, [-2.08, 1.18, 0.85]),
      box(0.62, 0.08, 1.6, m, [-2.08, 2.36, 0.85]),
      box(0.62, 0.08, 1.6, m, [-2.08, 1.62, 0.85]),
      box(0.62, 0.08, 1.6, m, [-2.08, 0.88, 0.85]),
      box(0.62, 0.1, 1.6, m, [-2.08, 0.05, 0.85]),
    ]);

    // Top Shelf Books
    addColorable(metaById['books-top'], (m) => [
      box(0.36, 0.48, 0.12, m, [-1.96, 1.9, 0.34]),
      box(0.36, 0.54, 0.11, m, [-1.96, 1.93, 0.47]),
      box(0.36, 0.44, 0.13, m, [-1.96, 1.88, 0.61]),
      box(0.36, 0.5, 0.11, m, [-1.96, 1.91, 0.75]),
      box(0.36, 0.46, 0.12, m, [-1.96, 1.89, 0.91], [0.16, 0, 0]),
      box(0.36, 0.42, 0.12, m, [-1.96, 1.87, 1.28]),
      box(0.36, 0.52, 0.12, m, [-1.96, 1.92, 1.42]),
    ]);

    // Lower Shelf Books
    addColorable(metaById['books-bottom'], (m) => [
      box(0.36, 0.46, 0.14, m, [-1.96, 1.15, 0.38]),
      box(0.36, 0.52, 0.12, m, [-1.96, 1.18, 0.53]),
      box(0.36, 0.4, 0.13, m, [-1.96, 1.12, 0.68]),
      box(0.36, 0.12, 0.42, m, [-1.96, 0.98, 1.15]),
      box(0.36, 0.11, 0.38, m, [-1.96, 1.09, 1.15]),
    ]);

    // Cozy Armchair (front-right)
    addColorable(metaById['armchair'], (m) => {
      const g = new THREE.Group();
      g.position.set(1.38, 0, 0.95);
      g.rotation.y = -0.68;
      g.add(
        box(1.18, 0.36, 1.08, m, [0, 0.36, 0]),
        box(1.18, 0.88, 0.28, m, [0, 0.82, -0.42]),
        box(0.24, 0.58, 1.08, m, [-0.52, 0.62, 0]),
        box(0.24, 0.58, 1.08, m, [0.52, 0.62, 0]),
        cylinder(0.05, 0.04, 0.22, 10, m, [-0.48, 0.11, -0.42]),
        cylinder(0.05, 0.04, 0.22, 10, m, [0.48, 0.11, -0.42]),
        cylinder(0.05, 0.04, 0.22, 10, m, [-0.48, 0.11, 0.42]),
        cylinder(0.05, 0.04, 0.22, 10, m, [0.48, 0.11, 0.42])
      );
      return g;
    });

    // Throw Pillow on armchair
    addColorable(metaById['pillow'], (m) => {
      const p = sphere(0.28, m, [1.45, 0.75, 0.86], [1.15, 0.95, 0.48]);
      p.rotation.set(0.18, -0.65, 0.12);
      return p;
    });

    // Potted Plant (back-right corner)
    addColorable(metaById['planter'], (m) => [
      cylinder(0.36, 0.26, 0.54, 20, m, [1.85, 0.27, -1.62]),
      torus(0.36, 0.045, m, [1.85, 0.54, -1.62], [Math.PI / 2, 0, 0]),
    ]);

    addColorable(metaById['plant-leaves'], (m) => {
      const g = new THREE.Group();
      g.position.set(1.85, 0.52, -1.62);
      const leafConfigs: Array<{ pos: [number, number, number]; rot: [number, number, number]; scale: [number, number, number] }> = [
        { pos: [0, 0.55, 0], rot: [0.2, 0, 0.1], scale: [0.34, 0.42, 0.08] },
        { pos: [-0.28, 0.44, 0.18], rot: [0.45, 0.8, 0.5], scale: [0.3, 0.38, 0.08] },
        { pos: [0.28, 0.46, 0.16], rot: [0.4, -0.8, -0.45], scale: [0.3, 0.38, 0.08] },
        { pos: [0.12, 0.48, -0.26], rot: [-0.5, 0.3, -0.2], scale: [0.28, 0.36, 0.08] },
        { pos: [-0.24, 0.34, -0.2], rot: [-0.4, -0.6, 0.4], scale: [0.26, 0.32, 0.08] },
        { pos: [0.02, 0.36, 0.32], rot: [0.7, 0.1, 0], scale: [0.28, 0.34, 0.08] },
      ];
      for (const cfg of leafConfigs) {
        const stem = cylinder(0.022, 0.028, 0.42, 8, m, [cfg.pos[0] * 0.45, cfg.pos[1] * 0.45, cfg.pos[2] * 0.45]);
        const leaf = sphere(0.75, m, cfg.pos, cfg.scale);
        leaf.rotation.set(...cfg.rot);
        g.add(stem, leaf);
      }
      return g;
    });

    // Sleeping Cat curled up on the rug!
    addColorable(metaById['cat'], (m) => {
      const g = new THREE.Group();
      g.position.set(0.05, 0.05, 0.72);
      g.rotation.y = 0.5;
      g.add(
        sphere(0.32, m, [0, 0.16, 0], [1.2, 0.62, 0.95]),
        sphere(0.18, m, [0.3, 0.2, 0.1], [1, 0.92, 0.95]),
        cone(0.065, 0.13, 4, m, [0.26, 0.36, 0.0], [0, 0, 0.15]),
        cone(0.065, 0.13, 4, m, [0.34, 0.36, 0.18], [0, 0, -0.1]),
        torus(0.26, 0.045, m, [-0.08, 0.1, 0.08], [Math.PI / 2, 0, 0.8])
      );
      return g;
    });

    return { root, objects, lampBulbMaterial };
  },
};
