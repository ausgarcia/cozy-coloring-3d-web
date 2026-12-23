import * as THREE from 'three';
import type { ColorableObjectMeta, SceneDefinition } from '../types';
import { box, cone, createSceneBuilder, cylinder, sphere, torus } from './geometryHelpers';

const OBJECTS: ColorableObjectMeta[] = [
  { id: 'garden-earth', label: 'Garden Ground', category: 'Garden', defaultClayColor: '#e4ddd3', roughness: 0.9 },
  { id: 'pond-water', label: 'Koi Pond Water', category: 'Garden', defaultClayColor: '#dfe6e8', roughness: 0.22, metalness: 0.08 },
  { id: 'pond-stones', label: 'Pond Rim Stones', category: 'Garden', defaultClayColor: '#ded7cd', roughness: 0.88 },
  { id: 'stepping-stones', label: 'Stepping Stones', category: 'Garden', defaultClayColor: '#e7e0d6', roughness: 0.86 },
  { id: 'pavilion-deck', label: 'Wooden Deck', category: 'Pavilion', defaultClayColor: '#e6ded2', roughness: 0.78 },
  { id: 'tatami', label: 'Tatami Mat', category: 'Pavilion', defaultClayColor: '#ece5d9', roughness: 0.92 },
  { id: 'shoji-frame', label: 'Shoji Screen Frame', category: 'Pavilion', defaultClayColor: '#ded5c8', roughness: 0.75 },
  { id: 'shoji-paper', label: 'Shoji Paper', category: 'Pavilion', defaultClayColor: '#f5f0e8', roughness: 0.85 },
  { id: 'pavilion-roof', label: 'Pavilion Roof', category: 'Pavilion', defaultClayColor: '#dfd7cc', roughness: 0.8 },
  { id: 'tea-table', label: 'Low Tea Table', category: 'Furniture', defaultClayColor: '#e3dad0', roughness: 0.72 },
  { id: 'cushions', label: 'Floor Cushions', category: 'Furniture', defaultClayColor: '#eee7dc', roughness: 0.92 },
  { id: 'teapot', label: 'Ceramic Teapot', category: 'Tea Set', defaultClayColor: '#e6dfd5', roughness: 0.45 },
  { id: 'teacups', label: 'Tea Cups', category: 'Tea Set', defaultClayColor: '#f2ece3', roughness: 0.42 },
  { id: 'stone-lantern', label: 'Stone Lantern', category: 'Garden', defaultClayColor: '#e0d9ce', roughness: 0.9 },
  { id: 'paper-lantern', label: 'Hanging Lantern', category: 'Lighting', defaultClayColor: '#f4eee4', roughness: 0.7 },
  { id: 'tree-trunk', label: 'Cherry Tree Trunk', category: 'Nature', defaultClayColor: '#dcd3c7', roughness: 0.88 },
  { id: 'tree-blossoms', label: 'Cherry Blossoms', category: 'Nature', defaultClayColor: '#f0e6e4', roughness: 0.82 },
  { id: 'bamboo-fence', label: 'Bamboo Fence', category: 'Garden', defaultClayColor: '#e4ded2', roughness: 0.8 },
];

export const teahouseGardenScene: SceneDefinition = {
  id: 'teahouse-garden',
  name: 'Teahouse Garden',
  subtitle: 'Tatami deck, koi pond & blossoms',
  description: 'A tranquil garden pavilion with a glowing paper lantern, steaming teapot, koi pond, and cherry blossoms.',
  previewGradient: ['#f6d6dc', '#cfe3d5'],
  accentLightPosition: [-0.35, 2.38, -0.32],
  defaultLighting: {
    ambientColor: '#fff4eb',
    ambientIntensity: 0.76,
    sunColor: '#ffe7cc',
    sunIntensity: 1.28,
    sunAzimuth: 58,
    sunElevation: 50,
    accentColor: '#ffb96b',
    accentIntensity: 1.8,
    accentEnabled: true,
    backdropColor: '#161423',
  },
  objects: OBJECTS,
  build() {
    const { root, objects, addColorable } = createSceneBuilder();
    const metaById = Object.fromEntries(OBJECTS.map((o) => [o.id, o]));

    // Garden Ground Base
    addColorable(metaById['garden-earth'], (m) => [
      box(5.6, 0.36, 5.6, m, [0, -0.18, 0]),
    ]);

    // Koi Pond Water (front-right)
    addColorable(metaById['pond-water'], (m) => [
      cylinder(1.22, 1.25, 0.06, 28, m, [1.22, 0.03, 1.15]),
    ]);

    // Pond Rim Stones
    addColorable(metaById['pond-stones'], (m) => {
      const stones: THREE.Object3D[] = [];
      const count = 11;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const r = 1.24 + (i % 2 === 0 ? 0.05 : -0.02);
        const sx = 1.22 + Math.cos(angle) * r;
        const sz = 1.15 + Math.sin(angle) * r;
        stones.push(sphere(0.22 + (i % 3) * 0.04, m, [sx, 0.1, sz], [1.2, 0.6, 1.0]));
      }
      return stones;
    });

    // Stepping Stones
    addColorable(metaById['stepping-stones'], (m) => [
      cylinder(0.32, 0.34, 0.07, 12, m, [-0.55, 0.035, 1.55]),
      cylinder(0.28, 0.3, 0.07, 12, m, [-1.18, 0.035, 1.88]),
      cylinder(0.3, 0.32, 0.07, 12, m, [-0.15, 0.035, 2.08]),
    ]);

    // Wooden Pavilion Deck (back-left)
    addColorable(metaById['pavilion-deck'], (m) => [
      box(3.3, 0.34, 3.2, m, [-0.95, 0.17, -0.95]),
      box(1.1, 0.16, 0.42, m, [-0.65, 0.08, 0.85]),
    ]);

    // Tatami Mat
    addColorable(metaById['tatami'], (m) => [
      box(2.75, 0.07, 2.65, m, [-0.98, 0.37, -0.98]),
    ]);

    // Shoji Screen Frame + Posts
    addColorable(metaById['shoji-frame'], (m) => [
      box(0.14, 2.7, 0.14, m, [-2.48, 1.65, -2.42]),
      box(0.14, 2.7, 0.14, m, [0.55, 1.65, -2.42]),
      box(0.14, 2.7, 0.14, m, [-2.48, 1.65, 0.48]),
      box(0.14, 2.7, 0.14, m, [0.55, 1.65, 0.48]),
      // Back wall frame
      box(3.0, 0.12, 0.12, m, [-0.96, 2.86, -2.42]),
      box(3.0, 0.12, 0.12, m, [-0.96, 0.42, -2.42]),
      box(0.08, 2.4, 0.1, m, [-1.45, 1.64, -2.42]),
      box(0.08, 2.4, 0.1, m, [-0.45, 1.64, -2.42]),
      // Left wall frame
      box(0.12, 0.12, 2.9, m, [-2.48, 2.86, -0.97]),
      box(0.12, 0.12, 2.9, m, [-2.48, 0.42, -0.97]),
      box(0.1, 2.4, 0.08, m, [-2.48, 1.64, -1.45]),
      box(0.1, 2.4, 0.08, m, [-2.48, 1.64, -0.45]),
    ]);

    // Shoji Paper
    addColorable(metaById['shoji-paper'], (m) => [
      box(2.9, 2.38, 0.04, m, [-0.96, 1.64, -2.44]),
      box(0.04, 2.38, 2.8, m, [-2.5, 1.64, -0.97]),
    ]);

    // Pavilion Roof (sloped eaves)
    addColorable(metaById['pavilion-roof'], (m) => [
      box(3.85, 0.16, 3.75, m, [-0.95, 3.04, -0.95]),
      box(3.2, 0.22, 3.1, m, [-0.95, 3.22, -0.95]),
      box(2.2, 0.18, 2.1, m, [-0.95, 3.4, -0.95]),
    ]);

    // Low Tea Table
    addColorable(metaById['tea-table'], (m) => [
      box(1.32, 0.09, 0.92, m, [-0.95, 0.78, -0.95]),
      box(0.1, 0.36, 0.1, m, [-1.52, 0.56, -1.32]),
      box(0.1, 0.36, 0.1, m, [-0.38, 0.56, -1.32]),
      box(0.1, 0.36, 0.1, m, [-1.52, 0.56, -0.58]),
      box(0.1, 0.36, 0.1, m, [-0.38, 0.56, -0.58]),
    ]);

    // Floor Cushions
    addColorable(metaById['cushions'], (m) => [
      box(0.64, 0.12, 0.64, m, [-0.95, 0.46, -1.82]),
      box(0.64, 0.12, 0.64, m, [-1.92, 0.46, -0.95]),
    ]);

    // Ceramic Teapot
    addColorable(metaById['teapot'], (m) => [
      sphere(0.16, m, [-0.95, 0.95, -0.95], [1.1, 0.85, 1.1]),
      cylinder(0.08, 0.09, 0.05, 16, m, [-0.95, 1.1, -0.95]),
      sphere(0.035, m, [-0.95, 1.14, -0.95]),
      torus(0.1, 0.022, m, [-1.14, 0.96, -0.95], [0, 0, Math.PI / 2]),
      cylinder(0.025, 0.04, 0.16, 10, m, [-0.76, 0.98, -0.95], [0, 0, -0.9]),
    ]);

    // Tea Cups
    addColorable(metaById['teacups'], (m) => [
      cylinder(0.065, 0.05, 0.11, 14, m, [-0.62, 0.88, -1.18]),
      cylinder(0.065, 0.05, 0.11, 14, m, [-1.25, 0.88, -0.72]),
    ]);

    // Hanging Paper Lantern (under pavilion eave)
    addColorable(metaById['paper-lantern'], (m) => [
      cylinder(0.02, 0.02, 0.45, 8, m, [-0.35, 2.75, -0.32]),
      sphere(0.22, m, [-0.35, 2.38, -0.32], [0.95, 1.25, 0.95]),
      cylinder(0.11, 0.11, 0.05, 16, m, [-0.35, 2.64, -0.32]),
      cylinder(0.1, 0.1, 0.05, 16, m, [-0.35, 2.12, -0.32]),
    ]);

    const lampBulbMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#fff5dc'),
      emissive: new THREE.Color('#ffb96b'),
      emissiveIntensity: 1.5,
      roughness: 0.2,
    });
    const bulb = sphere(0.09, lampBulbMaterial, [-0.35, 2.38, -0.32]);
    bulb.castShadow = false;
    root.add(bulb);

    // Stone Lantern by the pond
    addColorable(metaById['stone-lantern'], (m) => [
      cylinder(0.2, 0.26, 0.16, 6, m, [1.85, 0.08, -0.35]),
      cylinder(0.11, 0.13, 0.62, 6, m, [1.85, 0.46, -0.35]),
      cylinder(0.22, 0.18, 0.12, 6, m, [1.85, 0.82, -0.35]),
      cylinder(0.14, 0.14, 0.24, 6, m, [1.85, 1.0, -0.35]),
      cone(0.32, 0.24, 6, m, [1.85, 1.24, -0.35]),
    ]);

    // Cherry Blossom Tree (back-right)
    addColorable(metaById['tree-trunk'], (m) => [
      cylinder(0.14, 0.24, 1.45, 12, m, [1.75, 0.72, -1.65], [0.08, 0, 0.12]),
      cylinder(0.08, 0.13, 0.9, 10, m, [1.45, 1.52, -1.55], [0.1, 0, 0.55]),
      cylinder(0.08, 0.12, 0.85, 10, m, [2.02, 1.55, -1.72], [-0.15, 0, -0.48]),
    ]);

    addColorable(metaById['tree-blossoms'], (m) => [
      sphere(0.68, m, [1.65, 2.25, -1.62], [1.15, 0.82, 1.1]),
      sphere(0.54, m, [1.15, 1.98, -1.42], [1.1, 0.8, 1.0]),
      sphere(0.56, m, [2.12, 2.02, -1.78], [1.05, 0.82, 1.05]),
      sphere(0.45, m, [1.78, 2.55, -1.35], [1.0, 0.8, 1.0]),
    ]);

    // Bamboo Fence along back-right edge
    addColorable(metaById['bamboo-fence'], (m) => {
      const posts: THREE.Object3D[] = [];
      for (let i = 0; i < 6; i++) {
        posts.push(cylinder(0.055, 0.06, 1.35, 10, m, [0.95 + i * 0.34, 0.68, -2.55]));
      }
      posts.push(
        box(1.88, 0.07, 0.08, m, [1.8, 1.05, -2.55]),
        box(1.88, 0.07, 0.08, m, [1.8, 0.45, -2.55])
      );
      return posts;
    });

    return { root, objects, lampBulbMaterial };
  },
};
