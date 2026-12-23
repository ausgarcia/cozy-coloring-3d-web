import * as THREE from 'three';
import type { ColorableObjectMeta, SceneDefinition } from '../types';
import { box, cone, createSceneBuilder, cylinder, sphere, torus } from './geometryHelpers';

const OBJECTS: ColorableObjectMeta[] = [
  { id: 'tile-floor', label: 'Cafe Tile Floor', category: 'Room', defaultClayColor: '#e8e2d8', roughness: 0.72 },
  { id: 'wall-left', label: 'Left Cafe Wall', category: 'Room', defaultClayColor: '#f2ece3', roughness: 0.88 },
  { id: 'wall-right', label: 'Back Cafe Wall', category: 'Room', defaultClayColor: '#ede6dc', roughness: 0.88 },
  { id: 'awning-a', label: 'Awning Stripes A', category: 'Decor', defaultClayColor: '#ece4d8', roughness: 0.85 },
  { id: 'awning-b', label: 'Awning Stripes B', category: 'Decor', defaultClayColor: '#dfd6c8', roughness: 0.85 },
  { id: 'counter-base', label: 'Counter Base', category: 'Counter', defaultClayColor: '#e3dbd0', roughness: 0.78 },
  { id: 'counter-top', label: 'Marble Countertop', category: 'Counter', defaultClayColor: '#f4efe8', roughness: 0.45 },
  { id: 'display-case', label: 'Pastry Case Frame', category: 'Counter', defaultClayColor: '#e2dad0', roughness: 0.5 },
  { id: 'pastries', label: 'Croissants & Buns', category: 'Treats', defaultClayColor: '#eee5d8', roughness: 0.75 },
  { id: 'cake', label: 'Layered Cake', category: 'Treats', defaultClayColor: '#f3eae4', roughness: 0.65 },
  { id: 'espresso-machine', label: 'Espresso Machine', category: 'Counter', defaultClayColor: '#e0d9d0', roughness: 0.35, metalness: 0.25 },
  { id: 'coffee-cups', label: 'Latte Cups', category: 'Treats', defaultClayColor: '#f1ebe2', roughness: 0.42 },
  { id: 'chalkboard', label: 'Menu Chalkboard', category: 'Decor', defaultClayColor: '#dcd6ce', roughness: 0.88 },
  { id: 'cafe-table', label: 'Bistro Table', category: 'Seating', defaultClayColor: '#e5ddd1', roughness: 0.72 },
  { id: 'stools', label: 'Bistro Stools', category: 'Seating', defaultClayColor: '#dfd6ca', roughness: 0.78 },
  { id: 'pendant-lamp', label: 'Pendant Lamp Shade', category: 'Lighting', defaultClayColor: '#f0e9df', roughness: 0.55 },
  { id: 'bread-basket', label: 'Baguette Basket', category: 'Treats', defaultClayColor: '#e7dfd3', roughness: 0.85 },
  { id: 'herb-plant', label: 'Potted Rosemary', category: 'Decor', defaultClayColor: '#e1e5dc', roughness: 0.78 },
];

export const bakeryCounterScene: SceneDefinition = {
  id: 'bakery-counter',
  name: 'Bakery Counter',
  subtitle: 'Pastries, espresso & striped awning',
  description: 'A charming neighborhood patisserie corner with warm pendant lighting, fresh croissants, cake, and bistro seating.',
  previewGradient: ['#f8e0c2', '#e8d4e0'],
  accentLightPosition: [0.05, 2.38, -0.82],
  defaultLighting: {
    ambientColor: '#fff6eb',
    ambientIntensity: 0.74,
    sunColor: '#ffedd4',
    sunIntensity: 1.32,
    sunAzimuth: 36,
    sunElevation: 54,
    accentColor: '#ffc675',
    accentIntensity: 1.7,
    accentEnabled: true,
    backdropColor: '#18141f',
  },
  objects: OBJECTS,
  build() {
    const { root, objects, addColorable } = createSceneBuilder();
    const metaById = Object.fromEntries(OBJECTS.map((o) => [o.id, o]));

    // Cafe Floor
    addColorable(metaById['tile-floor'], (m) => [
      box(5.4, 0.36, 5.4, m, [0, -0.18, 0]),
    ]);

    // Walls
    addColorable(metaById['wall-left'], (m) => [
      box(0.3, 3.6, 5.4, m, [-2.55, 1.8, 0]),
    ]);

    addColorable(metaById['wall-right'], (m) => [
      box(5.1, 3.6, 0.3, m, [0.15, 1.8, -2.55]),
    ]);

    // Striped Awning along back wall
    addColorable(metaById['awning-a'], (m) => {
      const stripes: THREE.Object3D[] = [];
      for (let i = 0; i < 4; i++) {
        const x = -1.6 + i * 1.1;
        stripes.push(box(0.55, 0.14, 1.05, m, [x, 3.12, -1.92], [0.38, 0, 0]));
        stripes.push(cylinder(0.275, 0.275, 0.12, 12, m, [x, 2.86, -1.44], [Math.PI / 2, 0, 0]));
      }
      return stripes;
    });

    addColorable(metaById['awning-b'], (m) => {
      const stripes: THREE.Object3D[] = [];
      for (let i = 0; i < 4; i++) {
        const x = -1.05 + i * 1.1;
        stripes.push(box(0.55, 0.14, 1.05, m, [x, 3.12, -1.92], [0.38, 0, 0]));
        stripes.push(cylinder(0.275, 0.275, 0.12, 12, m, [x, 2.86, -1.44], [Math.PI / 2, 0, 0]));
      }
      return stripes;
    });

    // Main L-shaped Counter Base
    addColorable(metaById['counter-base'], (m) => [
      box(3.35, 1.05, 1.05, m, [0.05, 0.525, -1.05]),
      box(1.05, 1.05, 1.75, m, [-1.58, 0.525, -0.7]),
    ]);

    // Marble Countertop
    addColorable(metaById['counter-top'], (m) => [
      box(3.48, 0.11, 1.16, m, [0.05, 1.09, -1.05]),
      box(1.16, 0.11, 1.88, m, [-1.58, 1.09, -0.7]),
    ]);

    // Pastry Display Case
    addColorable(metaById['display-case'], (m) => [
      box(1.52, 0.08, 0.86, m, [0.58, 1.18, -1.02]),
      box(1.52, 0.07, 0.68, m, [0.58, 1.82, -1.1]),
      box(0.06, 0.64, 0.06, m, [-0.15, 1.5, -1.42]),
      box(0.06, 0.64, 0.06, m, [1.31, 1.5, -1.42]),
      box(0.06, 0.64, 0.06, m, [-0.15, 1.5, -0.62]),
      box(0.06, 0.64, 0.06, m, [1.31, 1.5, -0.62]),
      box(1.44, 0.05, 0.62, m, [0.58, 1.48, -1.05]),
    ]);

    // Croissants & Buns inside display case
    addColorable(metaById['pastries'], (m) => [
      torus(0.11, 0.048, m, [0.16, 1.28, -0.96], [Math.PI / 2, 0, 0.4]),
      torus(0.11, 0.048, m, [0.48, 1.28, -0.96], [Math.PI / 2, 0, -0.2]),
      sphere(0.11, m, [0.85, 1.28, -0.96], [1.15, 0.78, 1.05]),
      sphere(0.11, m, [1.12, 1.28, -0.96], [1.15, 0.78, 1.05]),
      sphere(0.1, m, [0.18, 1.58, -1.05], [1.1, 0.85, 1.1]),
      sphere(0.1, m, [0.46, 1.58, -1.05], [1.1, 0.85, 1.1]),
    ]);

    // Layered Cake on stand
    addColorable(metaById['cake'], (m) => [
      cylinder(0.24, 0.24, 0.14, 24, m, [0.96, 1.62, -1.05]),
      cylinder(0.16, 0.16, 0.12, 24, m, [0.96, 1.75, -1.05]),
      sphere(0.045, m, [0.96, 1.84, -1.05]),
    ]);

    // Espresso Machine
    addColorable(metaById['espresso-machine'], (m) => [
      box(0.86, 0.62, 0.66, m, [-1.42, 1.45, -1.05]),
      box(0.86, 0.14, 0.76, m, [-1.42, 1.78, -0.98]),
      cylinder(0.07, 0.07, 0.12, 14, m, [-1.58, 1.56, -0.68]),
      cylinder(0.07, 0.07, 0.12, 14, m, [-1.26, 1.56, -0.68]),
    ]);

    // Latte Cups
    addColorable(metaById['coffee-cups'], (m) => [
      cylinder(0.075, 0.06, 0.13, 16, m, [-1.58, 1.21, -0.66]),
      cylinder(0.075, 0.06, 0.13, 16, m, [-1.26, 1.21, -0.66]),
      cylinder(0.075, 0.06, 0.13, 16, m, [-0.55, 1.21, -0.78]),
    ]);

    // Chalkboard Menu on left wall
    addColorable(metaById['chalkboard'], (m) => [
      box(0.1, 1.15, 1.65, m, [-2.36, 2.18, 0.45]),
    ]);

    // Baguette Basket on side counter
    addColorable(metaById['bread-basket'], (m) => [
      cylinder(0.28, 0.22, 0.24, 18, m, [-1.52, 1.26, -0.05]),
      cylinder(0.07, 0.07, 0.56, 12, m, [-1.58, 1.5, -0.1], [0.22, 0, -0.15]),
      cylinder(0.07, 0.07, 0.52, 12, m, [-1.44, 1.48, 0.02], [-0.18, 0, 0.2]),
    ]);

    // Potted Rosemary on counter corner
    addColorable(metaById['herb-plant'], (m) => [
      cylinder(0.16, 0.12, 0.24, 16, m, [1.56, 1.26, -0.85]),
      sphere(0.2, m, [1.56, 1.52, -0.85], [1.05, 1.15, 1.05]),
      sphere(0.15, m, [1.45, 1.62, -0.8], [1, 1.1, 1]),
    ]);

    // Bistro Table (front-right)
    addColorable(metaById['cafe-table'], (m) => [
      cylinder(0.68, 0.68, 0.08, 28, m, [0.95, 1.02, 1.15]),
      cylinder(0.07, 0.07, 0.98, 14, m, [0.95, 0.5, 1.15]),
      cylinder(0.36, 0.4, 0.07, 20, m, [0.95, 0.035, 1.15]),
    ]);

    // Bistro Stools
    addColorable(metaById['stools'], (m) => [
      // Stool 1
      cylinder(0.26, 0.26, 0.08, 20, m, [0.08, 0.68, 1.38]),
      cylinder(0.035, 0.035, 0.66, 10, m, [-0.04, 0.33, 1.26]),
      cylinder(0.035, 0.035, 0.66, 10, m, [0.2, 0.33, 1.26]),
      cylinder(0.035, 0.035, 0.66, 10, m, [0.08, 0.33, 1.54]),
      // Stool 2
      cylinder(0.26, 0.26, 0.08, 20, m, [1.78, 0.68, 0.85]),
      cylinder(0.035, 0.035, 0.66, 10, m, [1.66, 0.33, 0.74]),
      cylinder(0.035, 0.035, 0.66, 10, m, [1.9, 0.33, 0.74]),
      cylinder(0.035, 0.035, 0.66, 10, m, [1.78, 0.33, 1.02]),
    ]);

    // Hanging Pendant Lamp above counter
    addColorable(metaById['pendant-lamp'], (m) => [
      cylinder(0.02, 0.02, 0.9, 8, m, [0.05, 3.05, -0.82]),
      cone(0.34, 0.3, 24, m, [0.05, 2.52, -0.82]),
    ]);

    const lampBulbMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#fff5dc'),
      emissive: new THREE.Color('#ffc675'),
      emissiveIntensity: 1.5,
      roughness: 0.2,
    });
    const bulb = sphere(0.095, lampBulbMaterial, [0.05, 2.38, -0.82]);
    bulb.castShadow = false;
    root.add(bulb);

    return { root, objects, lampBulbMaterial };
  },
};
