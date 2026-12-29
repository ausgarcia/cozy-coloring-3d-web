import type { SceneDefinition } from '../types';
import { box, cone, cylinder, sphere, torus } from './geometryHelpers';
import { addCutawayWalls, defineScene, makePlantParts, makeWindowFrame } from './sceneKit';

/** 6. Bookshop Nook */
const bookshopNook = defineScene({
  id: 'bookshop-nook',
  name: 'Bookshop Nook',
  subtitle: 'Tall shelves, rolling ladder & globe',
  description: 'A quiet corner bookshop with towering shelves, a wooden rolling ladder, checkout counter, vintage globe, and banker lamp.',
  previewGradient: ['#e8d8c5', '#c8d6d2'],
  accentLightPosition: [1.35, 1.48, 0.45],
  defaultLighting: {
    ambientColor: '#fff2de',
    ambientIntensity: 0.68,
    sunColor: '#ffe8c2',
    sunIntensity: 1.28,
    sunAzimuth: 40,
    sunElevation: 54,
    accentColor: '#ffcb74',
    accentIntensity: 2.2,
    accentEnabled: true,
    backdropColor: '#131422',
  },
  populate(s) {
    addCutawayWalls(s, { floorLabel: 'Parquet Floor', leftLabel: 'Bookshop Wall', backLabel: 'Gallery Wall', wallHeight: 3.7 });

    // Tall open-front back bookcase + open-front left bookcase
    s.part('bookcase-back', 'Tall Bookcase', 'Furniture', '#dfd4c6', (m) => [
      // Back panel
      box(3.8, 3.15, 0.08, m, [-0.35, 1.58, -2.32]),
      // Left, right & center dividers
      box(0.1, 3.15, 0.54, m, [-2.2, 1.58, -2.08]),
      box(0.1, 3.15, 0.54, m, [-0.95, 1.58, -2.08]),
      box(0.1, 3.15, 0.54, m, [0.25, 1.58, -2.08]),
      box(0.1, 3.15, 0.54, m, [1.5, 1.58, -2.08]),
      // Top, base & open shelves aligned beneath the book rows
      box(3.84, 0.1, 0.58, m, [-0.35, 3.14, -2.08]),
      box(3.8, 0.08, 0.54, m, [-0.35, 2.4, -2.08]),
      box(3.8, 0.08, 0.54, m, [-0.35, 1.6, -2.08]),
      box(3.8, 0.08, 0.54, m, [-0.35, 0.82, -2.08]),
      box(3.84, 0.12, 0.58, m, [-0.35, 0.06, -2.08]),
    ]);
    s.part('bookcase-left', 'Side Bookcase', 'Furniture', '#e2d7c9', (m) => [
      // Back panel against left wall
      box(0.08, 2.85, 2.4, m, [-2.32, 1.42, 0.45]),
      // Side walls & center divider
      box(0.54, 2.85, 0.1, m, [-2.08, 1.42, -0.7]),
      box(0.54, 2.85, 0.1, m, [-2.08, 1.42, 0.45]),
      box(0.54, 2.85, 0.1, m, [-2.08, 1.42, 1.6]),
      // Top, base & open shelves aligned beneath side books
      box(0.58, 0.1, 2.44, m, [-2.08, 2.84, 0.45]),
      box(0.54, 0.08, 2.4, m, [-2.08, 2.01, 0.45]),
      box(0.54, 0.08, 2.4, m, [-2.08, 1.14, 0.45]),
      box(0.58, 0.12, 2.44, m, [-2.08, 0.06, 0.45]),
    ]);

    // Colorable rows of books across 3 tiers (split into 3 distinct colorable groups!)
    s.part('books-row-top', 'Top Shelf Books', 'Props', '#ede3d6', (m) => [
      box(0.14, 0.44, 0.32, m, [-1.8, 2.65, -1.96]),
      box(0.16, 0.48, 0.32, m, [-1.58, 2.67, -1.96]),
      box(0.12, 0.4, 0.32, m, [-1.38, 2.63, -1.96]),
      box(0.16, 0.46, 0.32, m, [-1.18, 2.66, -1.96]),
      box(0.14, 0.44, 0.32, m, [-0.55, 2.65, -1.96]),
      box(0.16, 0.48, 0.32, m, [-0.32, 2.67, -1.96]),
      box(0.14, 0.42, 0.32, m, [-0.1, 2.64, -1.96]),
      box(0.16, 0.46, 0.32, m, [0.55, 2.66, -1.96]),
      box(0.16, 0.48, 0.32, m, [0.8, 2.67, -1.96]),
      box(0.14, 0.44, 0.32, m, [1.05, 2.65, -1.96]),
    ]);
    s.part('books-row-mid', 'Middle Shelf Books', 'Props', '#e6dcd0', (m) => [
      // Middle shelf row (y=1.60)
      box(0.16, 0.44, 0.32, m, [-1.76, 1.85, -1.96]),
      box(0.14, 0.48, 0.32, m, [-1.54, 1.87, -1.96]),
      box(0.16, 0.42, 0.32, m, [-1.3, 1.84, -1.96]),
      box(0.16, 0.46, 0.32, m, [-0.62, 1.86, -1.96]),
      box(0.14, 0.44, 0.32, m, [-0.4, 1.85, -1.96]),
      box(0.16, 0.48, 0.32, m, [0.45, 1.87, -1.96]),
      box(0.16, 0.44, 0.32, m, [0.7, 1.85, -1.96]),
      box(0.16, 0.46, 0.32, m, [0.95, 1.86, -1.96]),
      // Lower shelf row (y=0.82) — encyclopedias & leaning volumes
      box(0.16, 0.48, 0.34, m, [-1.88, 1.1, -1.96]),
      box(0.16, 0.46, 0.34, m, [-1.66, 1.09, -1.96]),
      box(0.14, 0.44, 0.34, m, [-1.45, 1.08, -1.96]),
      box(0.16, 0.48, 0.34, m, [-0.65, 1.1, -1.96]),
      box(0.16, 0.46, 0.34, m, [-0.42, 1.09, -1.96]),
      box(0.16, 0.42, 0.34, m, [-0.18, 1.07, -1.96]),
      box(0.16, 0.48, 0.34, m, [0.58, 1.1, -1.96]),
      box(0.16, 0.46, 0.34, m, [0.82, 1.09, -1.96]),
      box(0.16, 0.44, 0.34, m, [1.06, 1.08, -1.96]),
      // Bottom shelf row (y=0.12) — tall art folios & horizontal book stacks
      box(0.18, 0.52, 0.36, m, [-1.86, 0.38, -1.96]),
      box(0.16, 0.5, 0.36, m, [-1.62, 0.37, -1.96]),
      box(0.16, 0.48, 0.36, m, [-1.4, 0.36, -1.96]),
      box(0.52, 0.14, 0.36, m, [-0.35, 0.19, -1.96]),
      box(0.48, 0.14, 0.34, m, [-0.35, 0.33, -1.96]),
      box(0.44, 0.12, 0.32, m, [-0.35, 0.46, -1.96]),
      box(0.18, 0.52, 0.36, m, [0.68, 0.38, -1.96]),
      box(0.16, 0.48, 0.36, m, [0.92, 0.36, -1.96]),
      box(0.16, 0.5, 0.36, m, [1.14, 0.37, -1.96]),
    ]);
    s.part('books-side', 'Side Shelf Books', 'Props', '#ece2d5', (m) => [
      // Top & middle side bookcase rows
      box(0.32, 0.42, 0.16, m, [-1.96, 2.25, -0.35]),
      box(0.32, 0.46, 0.16, m, [-1.96, 2.27, -0.12]),
      box(0.32, 0.4, 0.16, m, [-1.96, 2.24, 0.1]),
      box(0.32, 0.46, 0.16, m, [-1.96, 2.27, 0.65]),
      box(0.32, 0.44, 0.16, m, [-1.96, 2.26, 0.92]),
      box(0.32, 0.42, 0.16, m, [-1.96, 1.38, -0.25]),
      box(0.32, 0.46, 0.16, m, [-1.96, 1.4, 0.05]),
      box(0.32, 0.44, 0.16, m, [-1.96, 1.39, 0.35]),
      box(0.32, 0.44, 0.16, m, [-1.96, 1.39, 0.72]),
      box(0.32, 0.46, 0.16, m, [-1.96, 1.4, 1.02]),
      // Bottom side bookcase row (y=0.12) — tall folios & stacked volumes
      box(0.34, 0.52, 0.18, m, [-1.96, 0.38, -0.35]),
      box(0.34, 0.5, 0.16, m, [-1.96, 0.37, -0.12]),
      box(0.34, 0.48, 0.16, m, [-1.96, 0.36, 0.1]),
      box(0.36, 0.14, 0.52, m, [-1.96, 0.19, 0.95]),
      box(0.34, 0.14, 0.48, m, [-1.96, 0.33, 0.95]),
      box(0.32, 0.14, 0.44, m, [-1.96, 0.47, 0.95]),
    ]);

    // Rolling wooden library ladder + brass rail
    s.part('ladder-rail', 'Brass Ladder Rail', 'Room', '#e6dcc8', (m) => [
      cylinder(0.035, 0.035, 3.8, 10, m, [-0.35, 2.95, -1.72], [0, 0, Math.PI / 2]),
    ], { metalness: 0.45, roughness: 0.3 });
    s.part('ladder', 'Rolling Ladder', 'Furniture', '#e0d5c6', (m) => [
      // Rails lean top-inward (-X rotation) to hook onto the brass rail at z=-1.72
      box(0.08, 3.05, 0.08, m, [0.05, 1.5, -1.48], [-0.16, 0, 0]),
      box(0.08, 3.05, 0.08, m, [0.58, 1.5, -1.48], [-0.16, 0, 0]),
      box(0.56, 0.06, 0.08, m, [0.31, 0.55, -1.32]),
      box(0.56, 0.06, 0.08, m, [0.31, 1.05, -1.4]),
      box(0.56, 0.06, 0.08, m, [0.31, 1.55, -1.48]),
      box(0.56, 0.06, 0.08, m, [0.31, 2.05, -1.56]),
      box(0.56, 0.06, 0.08, m, [0.31, 2.55, -1.64]),
    ]);

    // Persian reading rug
    s.part('shop-rug', 'Reading Rug', 'Decor', '#ece3d7', (m) => [
      box(2.85, 0.05, 2.25, m, [-0.15, 0.025, 0.65]),
    ], { roughness: 0.96 });

    // Plush reading armchair + floor book stack (exact rotated local frame facing center room)
    const rcX = -0.88;
    const rcZ = 0.72;
    const rcRy = -0.35;
    const rcCos = Math.cos(rcRy);
    const rcSin = Math.sin(rcRy);
    const rcPt = (lx: number, ly: number, lz: number): [number, number, number] => [
      rcX + lx * rcCos + lz * rcSin,
      ly,
      rcZ - lx * rcSin + lz * rcCos,
    ];
    s.part('reading-chair', 'Reading Chair', 'Furniture', '#eae0d4', (m) => [
      box(1.1, 0.36, 1.02, m, rcPt(0, 0.4, 0), [0, rcRy, 0]),
      box(1.1, 0.96, 0.24, m, rcPt(0, 0.9, 0.42), [0, rcRy, 0]),
      box(0.2, 0.58, 0.94, m, rcPt(-0.46, 0.62, 0.04), [0, rcRy, 0]),
      box(0.2, 0.58, 0.94, m, rcPt(0.46, 0.62, 0.04), [0, rcRy, 0]),
      cylinder(0.055, 0.04, 0.22, 8, m, rcPt(-0.42, 0.11, -0.36)),
      cylinder(0.055, 0.04, 0.22, 8, m, rcPt(0.42, 0.11, -0.36)),
      cylinder(0.055, 0.04, 0.22, 8, m, rcPt(-0.42, 0.11, 0.36)),
      cylinder(0.055, 0.04, 0.22, 8, m, rcPt(0.42, 0.11, 0.36)),
    ], { roughness: 0.9 });
    s.part('chair-cushion', 'Velvet Cushion', 'Decor', '#f3ece2', (m) => [
      box(0.46, 0.4, 0.18, m, rcPt(0, 0.78, 0.22), [-0.15, rcRy, 0]),
    ], { roughness: 0.94 });
    s.part('floor-books', 'Floor Book Stack', 'Props', '#ebe2d6', (m) => [
      box(0.5, 0.12, 0.36, m, [-0.08, 0.09, 1.25], [0, 0.18, 0]),
      box(0.46, 0.11, 0.34, m, [-0.06, 0.21, 1.25], [0, -0.1, 0]),
      box(0.42, 0.11, 0.32, m, [-0.08, 0.32, 1.25], [0, 0.32, 0]),
      box(0.38, 0.1, 0.28, m, [-0.06, 0.43, 1.25], [0, 0.05, 0]),
    ]);

    // Checkout counter + vintage cash register + banker's lamp
    s.part('counter', 'Checkout Desk', 'Furniture', '#dfd5c7', (m) => [
      box(1.15, 0.98, 1.85, m, [1.45, 0.49, 0.65]),
      box(1.25, 0.1, 1.96, m, [1.45, 1.02, 0.65]),
    ]);
    s.part('register', 'Vintage Register', 'Props', '#e8dfd2', (m) => [
      box(0.48, 0.38, 0.44, m, [1.42, 1.26, 1.1]),
      box(0.44, 0.2, 0.16, m, [1.42, 1.52, 0.98]),
    ], { metalness: 0.3 });
    s.part('banker-lamp-base', 'Banker Lamp Base', 'Lighting', '#e2d7c6', (m) => [
      cylinder(0.14, 0.16, 0.06, 14, m, [1.35, 1.1, 0.35]),
      cylinder(0.03, 0.03, 0.4, 8, m, [1.35, 1.32, 0.35]),
    ], { metalness: 0.35 });
    s.part('banker-lamp-shade', 'Banker Shade', 'Lighting', '#dfe8df', (m) => [
      cylinder(0.13, 0.13, 0.34, 14, m, [1.35, 1.56, 0.35], [0, 0, Math.PI / 2]),
    ], { roughness: 0.35 });
    s.bulb([1.35, 1.48, 0.35], 0.09);

    // Vintage world globe on stand
    s.part('globe-stand', 'Globe Stand', 'Furniture', '#ded3c4', (m) => [
      cylinder(0.24, 0.28, 0.08, 16, m, [1.65, 0.04, -1.25]),
      cylinder(0.05, 0.06, 0.85, 10, m, [1.65, 0.48, -1.25]),
      torus(0.36, 0.03, m, [1.65, 1.16, -1.25], [0, 0.4, 0.3]),
    ]);
    s.part('globe-sphere', 'World Globe', 'Decor', '#e1e7ea', (m) => [
      sphere(0.32, m, [1.65, 1.16, -1.25]),
    ], { roughness: 0.45 });

    // Wooden book display table in center + open book
    s.part('display-table', 'Display Table', 'Furniture', '#e1d7c8', (m) => [
      box(1.15, 0.09, 0.82, m, [0.18, 0.56, -0.35]),
      box(0.08, 0.54, 0.08, m, [-0.32, 0.27, -0.68]),
      box(0.08, 0.54, 0.08, m, [0.68, 0.27, -0.68]),
      box(0.08, 0.54, 0.08, m, [-0.32, 0.27, -0.02]),
      box(0.08, 0.54, 0.08, m, [0.68, 0.27, -0.02]),
    ]);
    s.part('open-book', 'Open Storybook', 'Props', '#f5f0e8', (m) => [
      box(0.34, 0.05, 0.42, m, [0.02, 0.64, -0.35], [0, 0, -0.18]),
      box(0.34, 0.05, 0.42, m, [0.34, 0.64, -0.35], [0, 0, 0.18]),
    ]);

    // Potted ficus in front-left corner
    const ficus = makePlantParts(-1.65, 0, 1.92, 0.82);
    s.part('shop-pot', 'Corner Pot', 'Plants', '#e3d9cc', ficus.pot);
    s.part('shop-plant', 'Bookshop Ficus', 'Plants', '#dfe6dc', ficus.leaves);
  },
});

/** 7. Vinyl Record Lounge */
const vinylRecordLounge = defineScene({
  id: 'vinyl-record-lounge',
  name: 'Vinyl Record Lounge',
  subtitle: 'Hi-fi stereo, record crates & retro sofa',
  description: 'A mid-century listening room with a hi-fi turntable console, twin speakers, vinyl crates, plush sofa, and globe floor lamp.',
  previewGradient: ['#e6d2c4', '#c9cce0'],
  accentLightPosition: [-1.72, 2.28, -1.55],
  defaultLighting: {
    ambientColor: '#e8d8ee',
    ambientIntensity: 0.6,
    sunColor: '#ffd4b0',
    sunIntensity: 1.15,
    sunAzimuth: 36,
    sunElevation: 48,
    accentColor: '#ffad5c',
    accentIntensity: 2.6,
    accentEnabled: true,
    backdropColor: '#12101d',
  },
  populate(s) {
    addCutawayWalls(s, { floorLabel: 'Walnut Floor', leftLabel: 'Acoustic Wall', backLabel: 'Gallery Wall', wallHeight: 3.6 });

    // Acoustic wood slat panel on back wall
    s.part('wall-slats', 'Acoustic Slats', 'Room', '#dfd4c6', (m) => [
      box(0.12, 2.6, 0.08, m, [-1.2, 1.75, -2.35]),
      box(0.12, 2.6, 0.08, m, [-0.95, 1.75, -2.35]),
      box(0.12, 2.6, 0.08, m, [-0.7, 1.75, -2.35]),
      box(0.12, 2.6, 0.08, m, [-0.45, 1.75, -2.35]),
      box(0.12, 2.6, 0.08, m, [-0.2, 1.75, -2.35]),
      box(0.12, 2.6, 0.08, m, [0.05, 1.75, -2.35]),
      box(0.12, 2.6, 0.08, m, [0.3, 1.75, -2.35]),
      box(0.12, 2.6, 0.08, m, [0.55, 1.75, -2.35]),
    ]);

    // Framed album covers on left wall
    s.part('album-frames', 'Wall Album Art', 'Decor', '#ede5da', (m) => [
      box(0.06, 0.68, 0.68, m, [-2.37, 2.35, -0.8]),
      box(0.06, 0.68, 0.68, m, [-2.37, 2.35, 0.12]),
      box(0.06, 0.68, 0.68, m, [-2.37, 2.35, 1.04]),
      box(0.06, 0.68, 0.68, m, [-2.37, 1.48, -0.34]),
      box(0.06, 0.68, 0.68, m, [-2.37, 1.48, 0.58]),
    ]);

    // Mid-century credenza + turntable + stereo amp
    s.part('credenza', 'Hi-Fi Credenza', 'Furniture', '#e0d5c6', (m) => [
      box(2.35, 0.58, 0.78, m, [-0.25, 0.68, -1.85]),
      cylinder(0.04, 0.025, 0.42, 8, m, [-1.32, 0.2, -2.14], [0, 0, -0.1]),
      cylinder(0.04, 0.025, 0.42, 8, m, [0.82, 0.2, -2.14], [0, 0, 0.1]),
      cylinder(0.04, 0.025, 0.42, 8, m, [-1.32, 0.2, -1.56], [0, 0, -0.1]),
      cylinder(0.04, 0.025, 0.42, 8, m, [0.82, 0.2, -1.56], [0, 0, 0.1]),
    ]);
    s.part('turntable-base', 'Turntable Deck', 'Props', '#eae2d8', (m) => [
      box(0.76, 0.14, 0.58, m, [-0.72, 1.04, -1.84]),
      cylinder(0.22, 0.22, 0.04, 24, m, [-0.8, 1.13, -1.84]),
      cylinder(0.02, 0.02, 0.34, 8, m, [-0.46, 1.15, -1.84], [0.4, 0, 0.3]),
    ]);
    s.part('amp', 'Stereo Amplifier', 'Props', '#e3dcd4', (m) => [
      box(0.74, 0.24, 0.52, m, [0.32, 1.09, -1.85]),
      cylinder(0.05, 0.05, 0.06, 12, m, [0.1, 1.09, -1.57], [Math.PI / 2, 0, 0]),
      cylinder(0.05, 0.05, 0.06, 12, m, [0.54, 1.09, -1.57], [Math.PI / 2, 0, 0]),
    ], { metalness: 0.35, roughness: 0.35 });

    // Twin floor-standing hi-fi speakers
    s.part('speaker-cabinets', 'Speaker Cabinets', 'Furniture', '#dfd4c6', (m) => [
      box(0.62, 1.18, 0.56, m, [1.45, 0.59, -1.86]),
      box(0.62, 1.18, 0.56, m, [-1.92, 0.59, -1.86]),
    ]);
    s.part('speaker-cones', 'Speaker Drivers', 'Props', '#e8e2da', (m) => [
      cylinder(0.2, 0.2, 0.05, 18, m, [1.45, 0.44, -1.57], [Math.PI / 2, 0, 0]),
      cylinder(0.12, 0.12, 0.05, 16, m, [1.45, 0.88, -1.57], [Math.PI / 2, 0, 0]),
      cylinder(0.2, 0.2, 0.05, 18, m, [-1.92, 0.44, -1.57], [Math.PI / 2, 0, 0]),
      cylinder(0.12, 0.12, 0.05, 16, m, [-1.92, 0.88, -1.57], [Math.PI / 2, 0, 0]),
    ]);

    // Shag round rug
    s.part('shag-rug', 'Shag Lounge Rug', 'Decor', '#efe7dc', (m) => [
      cylinder(1.75, 1.75, 0.06, 36, m, [0.1, 0.03, 0.65]),
    ], { roughness: 0.98 });

    // Retro curved sofa + 2 pillows
    s.part('sofa', 'Mid-Century Sofa', 'Furniture', '#ebe1d5', (m) => [
      box(2.35, 0.42, 1.02, m, [-0.15, 0.42, 1.48]),
      box(2.35, 0.72, 0.26, m, [-0.15, 0.86, 1.88]),
      box(0.24, 0.62, 1.02, m, [-1.26, 0.64, 1.48]),
      box(0.24, 0.62, 1.02, m, [0.96, 0.64, 1.48]),
      cylinder(0.04, 0.03, 0.24, 8, m, [-1.18, 0.12, 1.1]),
      cylinder(0.04, 0.03, 0.24, 8, m, [0.88, 0.12, 1.1]),
      cylinder(0.04, 0.03, 0.24, 8, m, [-1.18, 0.12, 1.86]),
      cylinder(0.04, 0.03, 0.24, 8, m, [0.88, 0.12, 1.86]),
    ], { roughness: 0.9 });
    s.part('sofa-pillows', 'Accent Pillows', 'Decor', '#f3ece2', (m) => [
      box(0.46, 0.42, 0.18, m, [-0.88, 0.82, 1.62], [0.15, 0.18, 0]),
      box(0.46, 0.42, 0.18, m, [0.58, 0.82, 1.62], [0.15, -0.18, 0]),
    ], { roughness: 0.95 });

    // Kidney coffee table + headphones stand + vinyl sleeve
    s.part('coffee-table', 'Coffee Table', 'Furniture', '#e2d7c8', (m) => [
      cylinder(0.68, 0.68, 0.08, 24, m, [-0.05, 0.44, 0.22]),
      cylinder(0.04, 0.03, 0.42, 8, m, [-0.4, 0.21, 0.0]),
      cylinder(0.04, 0.03, 0.42, 8, m, [0.3, 0.21, 0.0]),
      cylinder(0.04, 0.03, 0.42, 8, m, [-0.05, 0.21, 0.56]),
    ]);
    s.part('headphones', 'Studio Headphones', 'Props', '#eae3da', (m) => [
      torus(0.14, 0.028, m, [-0.22, 0.66, 0.18]),
      cylinder(0.075, 0.075, 0.08, 14, m, [-0.35, 0.6, 0.18], [0, 0, Math.PI / 2]),
      cylinder(0.075, 0.075, 0.08, 14, m, [-0.09, 0.6, 0.18], [0, 0, Math.PI / 2]),
    ]);
    s.part('table-vinyl', 'Now Playing Vinyl', 'Props', '#ded8d0', (m) => [
      box(0.44, 0.03, 0.44, m, [0.22, 0.5, 0.24], [0, 0.25, 0]),
    ]);

    // Wooden record crate + colorful vinyl sleeves on right
    s.part('record-crate', 'Vinyl Crate', 'Furniture', '#dfd4c5', (m) => [
      box(0.76, 0.46, 0.92, m, [1.72, 0.23, 0.25]),
    ]);
    s.part('crate-sleeves', 'Record Sleeves', 'Props', '#ece2d6', (m) => [
      box(0.62, 0.52, 0.06, m, [1.72, 0.36, -0.05]),
      box(0.62, 0.54, 0.06, m, [1.72, 0.37, 0.1]),
      box(0.62, 0.52, 0.06, m, [1.72, 0.36, 0.25]),
      box(0.62, 0.55, 0.06, m, [1.72, 0.38, 0.4]),
      box(0.62, 0.52, 0.06, m, [1.72, 0.36, 0.55]),
    ]);

    // Mid-century globe floor lamp
    s.part('floor-lamp-pole', 'Brass Lamp Pole', 'Lighting', '#e2d7c5', (m) => [
      cylinder(0.22, 0.24, 0.07, 16, m, [-1.72, 0.04, -0.55]),
      cylinder(0.035, 0.035, 2.15, 10, m, [-1.72, 1.12, -0.55]),
    ], { metalness: 0.4 });
    s.part('lamp-globe', 'Milk Glass Globe', 'Lighting', '#f6f0e6', (m) => [
      sphere(0.24, m, [-1.72, 2.28, -0.55]),
    ], { roughness: 0.25 });
    s.bulb([-1.72, 2.28, -0.55], 0.14);

    // Potted snake plant in front right
    const plant = makePlantParts(1.85, 0, 1.55, 0.85);
    s.part('lounge-pot', 'Ceramic Pot', 'Plants', '#e3d9cc', plant.pot);
    s.part('lounge-plant', 'Rubber Plant', 'Plants', '#dfe6dc', plant.leaves);
  },
});

/** 8. Pottery Studio */
const potteryStudio = defineScene({
  id: 'pottery-studio',
  name: 'Pottery Studio',
  subtitle: 'Spinning wheel, kiln & drying shelves',
  description: 'A sunlit ceramics workshop with a pottery wheel, warm kiln, drying shelves of vases and bowls, glaze jars, and worktable.',
  previewGradient: ['#ebd8c5', '#d5ded8'],
  accentLightPosition: [-1.7, 1.05, -1.65],
  defaultLighting: {
    ambientColor: '#fff3e2',
    ambientIntensity: 0.72,
    sunColor: '#ffebc8',
    sunIntensity: 1.32,
    sunAzimuth: 46,
    sunElevation: 56,
    accentColor: '#ff964f',
    accentIntensity: 2.3,
    accentEnabled: true,
    backdropColor: '#15141e',
  },
  populate(s) {
    const potteryWin = { center: 0.55, width: 1.62, yCenter: 2.05, height: 1.38 };
    addCutawayWalls(s, {
      floorLabel: 'Studio Concrete',
      leftLabel: 'Brick Studio Wall',
      backLabel: 'Plaster Wall',
      wallHeight: 3.65,
      leftWindow: potteryWin,
    });

    // Electric Kiln in back-left corner with warm glowing peephole
    s.part('kiln-body', 'Ceramic Kiln', 'Furniture', '#e0dcd6', (m) => [
      cylinder(0.68, 0.68, 1.35, 10, m, [-1.7, 0.68, -1.72]),
      cylinder(0.72, 0.72, 0.14, 10, m, [-1.7, 1.4, -1.72]),
    ], { metalness: 0.25 });
    s.part('kiln-window', 'Kiln Glow', 'Lighting', '#f7e5c6', (m) => [
      box(0.28, 0.22, 0.08, m, [-1.32, 0.96, -1.12], [0, 0.6, 0]),
    ]);
    s.bulb([-1.32, 0.96, -1.1], 0.1);

    // Tall drying shelves along back wall
    s.part('drying-rack', 'Drying Shelves', 'Furniture', '#dfd4c5', (m) => [
      box(2.65, 0.08, 0.56, m, [0.55, 0.72, -2.02]),
      box(2.65, 0.08, 0.56, m, [0.55, 1.42, -2.02]),
      box(2.65, 0.08, 0.56, m, [0.55, 2.12, -2.02]),
      box(2.65, 0.08, 0.56, m, [0.55, 2.82, -2.02]),
      box(0.08, 2.9, 0.56, m, [-0.75, 1.45, -2.02]),
      box(0.08, 2.9, 0.56, m, [0.55, 1.45, -2.02]),
      box(0.08, 2.9, 0.56, m, [1.85, 1.45, -2.02]),
    ]);

    // Pottery pieces across the shelves (vases, bowls, mugs)
    s.part('shelf-vases', 'Tall Ceramic Vases', 'Props', '#eae2d6', (m) => [
      cylinder(0.11, 0.18, 0.44, 14, m, [-0.42, 2.38, -2.0]),
      cylinder(0.14, 0.12, 0.38, 14, m, [0.05, 2.35, -2.0]),
      cylinder(0.09, 0.16, 0.48, 14, m, [0.95, 2.4, -2.0]),
      cylinder(0.15, 0.14, 0.36, 14, m, [1.45, 2.34, -2.0]),
    ], { roughness: 0.45 });
    s.part('shelf-bowls', 'Clay Bowls', 'Props', '#e6dcd0', (m) => [
      cylinder(0.22, 0.14, 0.18, 16, m, [-0.4, 1.56, -2.0]),
      cylinder(0.2, 0.12, 0.16, 16, m, [0.12, 1.55, -2.0]),
      cylinder(0.22, 0.14, 0.18, 16, m, [0.95, 1.56, -2.0]),
      cylinder(0.18, 0.12, 0.16, 16, m, [1.45, 1.55, -2.0]),
    ], { roughness: 0.5 });
    s.part('shelf-pitchers', 'Glazed Pitchers', 'Props', '#ede5da', (m) => [
      cylinder(0.12, 0.16, 0.36, 14, m, [-0.35, 0.94, -2.0]),
      cylinder(0.12, 0.16, 0.32, 14, m, [0.15, 0.92, -2.0]),
      cylinder(0.14, 0.18, 0.38, 14, m, [1.05, 0.95, -2.0]),
    ], { roughness: 0.35 });

    // Pottery Wheel + spinning clay vase + wooden stool in center
    s.part('wheel-body', 'Pottery Wheel', 'Furniture', '#e1dcd5', (m) => [
      box(0.88, 0.36, 1.05, m, [-0.45, 0.62, 0.42]),
      cylinder(0.05, 0.05, 0.52, 8, m, [-0.82, 0.26, 0.02]),
      cylinder(0.05, 0.05, 0.52, 8, m, [-0.08, 0.26, 0.02]),
      cylinder(0.05, 0.05, 0.52, 8, m, [-0.45, 0.26, 0.88]),
      cylinder(0.38, 0.38, 0.08, 22, m, [-0.45, 0.84, 0.32]),
    ], { metalness: 0.2 });
    s.part('wheel-clay', 'Wet Clay Vase', 'Props', '#e6dbd0', (m) => [
      cylinder(0.14, 0.2, 0.34, 18, m, [-0.45, 1.05, 0.32]),
      cylinder(0.17, 0.14, 0.12, 18, m, [-0.45, 1.26, 0.32]),
    ], { roughness: 0.65 });
    s.part('potter-stool', 'Potter Stool', 'Furniture', '#dfd4c6', (m) => [
      cylinder(0.28, 0.28, 0.08, 16, m, [-0.45, 0.56, 1.28]),
      cylinder(0.04, 0.04, 0.54, 8, m, [-0.6, 0.27, 1.15]),
      cylinder(0.04, 0.04, 0.54, 8, m, [-0.3, 0.27, 1.15]),
      cylinder(0.04, 0.04, 0.54, 8, m, [-0.45, 0.27, 1.44]),
    ]);

    // Glazing worktable on right side + glaze buckets + brush cup
    s.part('worktable', 'Glazing Table', 'Furniture', '#e0d5c6', (m) => [
      box(1.12, 0.1, 1.95, m, [1.55, 0.92, 0.45]),
      box(0.09, 0.9, 0.09, m, [1.06, 0.45, -0.44]),
      box(0.09, 0.9, 0.09, m, [2.04, 0.45, -0.44]),
      box(0.09, 0.9, 0.09, m, [1.06, 0.45, 1.34]),
      box(0.09, 0.9, 0.09, m, [2.04, 0.45, 1.34]),
    ]);
    s.part('glaze-jars', 'Glaze Jars', 'Props', '#eae2d8', (m) => [
      cylinder(0.11, 0.11, 0.24, 12, m, [1.72, 1.09, -0.15]),
      cylinder(0.11, 0.11, 0.24, 12, m, [1.72, 1.09, 0.18]),
      cylinder(0.11, 0.11, 0.24, 12, m, [1.72, 1.09, 0.5]),
      cylinder(0.14, 0.14, 0.28, 14, m, [1.4, 1.11, 0.95]),
    ]);
    s.part('clay-buckets', 'Clay Buckets', 'Props', '#e4ddd4', (m) => [
      cylinder(0.24, 0.2, 0.42, 14, m, [1.52, 0.21, 0.08]),
      cylinder(0.24, 0.2, 0.42, 14, m, [1.52, 0.21, 0.78]),
    ]);

    // Left studio window (real cut-through opening + hollow frame + translucent glass)
    s.part('studio-window', 'Studio Window', 'Room', '#e0d6c8', (m) => makeWindowFrame('left', potteryWin, m));
    s.part('window-glass', 'Daylight Glass', 'Room', '#dde7ee', (m) => [
      box(0.04, 1.38, 1.62, m, [-2.55, 2.05, 0.55]),
    ], { roughness: 0.22, opacity: 0.26 });
    s.part('apron', 'Potter Apron', 'Decor', '#ece3d7', (m) => [
      box(0.08, 0.95, 0.56, m, [-2.34, 1.32, 1.82]),
    ], { roughness: 0.92 });
    s.part('studio-lamp', 'Workshop Lamp', 'Lighting', '#e8dfd3', (m) => [
      cylinder(0.025, 0.025, 0.95, 8, m, [-0.45, 3.15, 0.32]),
      cone(0.32, 0.24, 18, m, [-0.45, 2.62, 0.32]),
    ]);

    // Corner studio plant
    const plant = makePlantParts(-1.68, 0, 1.85, 0.85);
    s.part('studio-pot', 'Handmade Planter', 'Plants', '#e3d9cc', plant.pot);
    s.part('studio-leaves', 'Studio Monstera', 'Plants', '#dfe6dc', plant.leaves);
  },
});

/** 9. Flower & Tea Stall */
const flowerTeaStall = defineScene({
  id: 'flower-tea-stall',
  name: 'Flower & Tea Stall',
  subtitle: 'Striped awning, bouquets & tea counter',
  description: 'A charming cobblestone street stall with a striped awning, tiered flower buckets, chalkboard menu, tea urn, and glowing lanterns.',
  previewGradient: ['#f2d6d0', '#d8e8d4'],
  accentLightPosition: [0.0, 2.55, -0.35],
  defaultLighting: {
    ambientColor: '#fff4e6',
    ambientIntensity: 0.75,
    sunColor: '#ffefc8',
    sunIntensity: 1.4,
    sunAzimuth: 50,
    sunElevation: 56,
    accentColor: '#ffcf76',
    accentIntensity: 2.0,
    accentEnabled: true,
    backdropColor: '#121521',
  },
  populate(s) {
    // Cobblestone street plaza base
    s.part('cobble-base', 'Cobblestone Plaza', 'Room', '#e2dfd9', (m) => [
      box(5.4, 0.36, 5.4, m, [0, -0.18, 0]),
    ], { roughness: 0.92 });
    s.part('cobble-stones', 'Accent Stones', 'Room', '#ebe6dd', (m) => [
      box(0.85, 0.04, 0.65, m, [-1.5, 0.02, 1.55]),
      box(0.75, 0.04, 0.58, m, [-0.45, 0.02, 1.85]),
      box(0.88, 0.04, 0.62, m, [0.75, 0.02, 1.65]),
      box(0.8, 0.04, 0.6, m, [1.75, 0.02, 1.45]),
    ]);

    // Back brick garden wall
    s.part('garden-wall', 'Brick Backdrop Wall', 'Room', '#e8dfd5', (m) => [
      box(5.4, 2.85, 0.34, m, [0, 1.42, -2.48]),
    ]);

    // Wooden market stall frame & counter
    s.part('stall-frame', 'Timber Stall Frame', 'Furniture', '#dfd4c5', (m) => [
      box(0.14, 2.85, 0.14, m, [-1.95, 1.42, -1.55]),
      box(0.14, 2.85, 0.14, m, [1.95, 1.42, -1.55]),
      box(0.14, 2.55, 0.14, m, [-1.95, 1.28, 0.35]),
      box(0.14, 2.55, 0.14, m, [1.95, 1.28, 0.35]),
      box(4.05, 0.14, 0.14, m, [0, 2.85, -1.55]),
      box(4.05, 0.14, 0.14, m, [0, 2.55, 0.35]),
    ]);
    s.part('stall-counter', 'Market Counter', 'Furniture', '#e4d9ca', (m) => [
      box(3.85, 0.96, 1.05, m, [0, 0.48, -0.45]),
      box(4.05, 0.1, 1.2, m, [0, 1.0, -0.45]),
    ]);

    // Striped fabric awning (two alternating colorable stripe sets!)
    s.part('awning-a', 'Awning Stripes A', 'Decor', '#efe4d8', (m) => [
      box(0.68, 0.1, 2.45, m, [-1.68, 2.72, -0.52], [0.16, 0, 0]),
      box(0.68, 0.1, 2.45, m, [-0.34, 2.72, -0.52], [0.16, 0, 0]),
      box(0.68, 0.1, 2.45, m, [1.0, 2.72, -0.52], [0.16, 0, 0]),
    ], { roughness: 0.9 });
    s.part('awning-b', 'Awning Stripes B', 'Decor', '#e4d8cc', (m) => [
      box(0.68, 0.1, 2.45, m, [-1.01, 2.72, -0.52], [0.16, 0, 0]),
      box(0.68, 0.1, 2.45, m, [0.33, 2.72, -0.52], [0.16, 0, 0]),
      box(0.68, 0.1, 2.45, m, [1.67, 2.72, -0.52], [0.16, 0, 0]),
    ], { roughness: 0.9 });

    // Tiered flower display stand in front left
    s.part('flower-stand', 'Flower Step Stand', 'Furniture', '#e0d5c6', (m) => [
      box(1.75, 0.36, 0.56, m, [-1.05, 0.18, 0.72]),
      box(1.75, 0.68, 0.48, m, [-1.05, 0.34, 0.25]),
    ]);

    // Galvanized flower buckets + 3 distinct bouquet color groups!
    s.part('flower-buckets', 'Flower Buckets', 'Props', '#dfe2e4', (m) => [
      cylinder(0.2, 0.15, 0.34, 14, m, [-1.62, 0.52, 0.72]),
      cylinder(0.2, 0.15, 0.34, 14, m, [-1.05, 0.52, 0.72]),
      cylinder(0.2, 0.15, 0.34, 14, m, [-0.48, 0.52, 0.72]),
      cylinder(0.2, 0.15, 0.34, 14, m, [-1.52, 0.84, 0.25]),
      cylinder(0.2, 0.15, 0.34, 14, m, [-0.95, 0.84, 0.25]),
      cylinder(0.2, 0.15, 0.34, 14, m, [-0.38, 0.84, 0.25]),
    ], { metalness: 0.3 });
    s.part('bouquets-tulips', 'Tulip Bouquets', 'Plants', '#f2e0dc', (m) => [
      sphere(0.26, m, [-1.62, 0.82, 0.72], [1.1, 0.9, 1.1]),
      sphere(0.26, m, [-0.95, 1.15, 0.25], [1.1, 0.9, 1.1]),
    ]);
    s.part('bouquets-sunflowers', 'Sunflower Bouquets', 'Plants', '#f4ebd4', (m) => [
      sphere(0.27, m, [-1.05, 0.84, 0.72], [1.15, 0.95, 1.15]),
      sphere(0.25, m, [-0.38, 1.14, 0.25], [1.1, 0.9, 1.1]),
    ]);
    s.part('bouquets-lavender', 'Lavender Bouquets', 'Plants', '#e6e0ee', (m) => [
      sphere(0.25, m, [-0.48, 0.82, 0.72], [1.05, 1.0, 1.05]),
      sphere(0.26, m, [-1.52, 1.14, 0.25], [1.05, 1.0, 1.05]),
    ]);

    // Brass tea urn + teacups + pastry tray on counter
    s.part('tea-urn', 'Brass Tea Urn', 'Props', '#eae0cf', (m) => [
      cylinder(0.22, 0.24, 0.56, 16, m, [1.25, 1.33, -0.52]),
      cone(0.22, 0.16, 16, m, [1.25, 1.69, -0.52]),
    ], { metalness: 0.45, roughness: 0.3 });
    s.part('teacups', 'Porcelain Teacups', 'Props', '#f4efe7', (m) => [
      cylinder(0.09, 0.07, 0.13, 12, m, [0.55, 1.12, -0.35]),
      cylinder(0.09, 0.07, 0.13, 12, m, [0.8, 1.12, -0.32]),
      cylinder(0.09, 0.07, 0.13, 12, m, [0.68, 1.12, -0.6]),
    ], { roughness: 0.38 });
    s.part('ribbon-spools', 'Ribbon Spools', 'Props', '#ede3d8', (m) => [
      cylinder(0.11, 0.11, 0.18, 14, m, [-0.45, 1.14, -0.45]),
      cylinder(0.11, 0.11, 0.18, 14, m, [-0.15, 1.14, -0.48]),
    ]);

    // Chalkboard A-frame sign on right
    s.part('chalkboard-frame', 'Signboard Frame', 'Furniture', '#dfd4c5', (m) => [
      box(0.76, 1.02, 0.1, m, [1.45, 0.52, 1.05], [-0.15, -0.35, 0]),
      box(0.76, 1.02, 0.1, m, [1.32, 0.52, 0.85], [0.15, -0.35, 0]),
    ]);
    s.part('chalkboard-face', 'Chalkboard Menu', 'Props', '#d8d7dc', (m) => [
      box(0.62, 0.82, 0.04, m, [1.48, 0.54, 1.1], [-0.15, -0.35, 0]),
    ]);

    // Bistro cafe stool + hanging flower baskets + glowing lanterns
    s.part('cafe-stool', 'Bistro Stool', 'Furniture', '#e0d6c8', (m) => [
      cylinder(0.28, 0.28, 0.07, 16, m, [0.45, 0.65, 1.15]),
      cylinder(0.04, 0.04, 0.64, 8, m, [0.45, 0.32, 1.15]),
      cylinder(0.24, 0.26, 0.05, 14, m, [0.45, 0.03, 1.15]),
    ]);
    s.part('hanging-lanterns', 'Stall Lanterns', 'Lighting', '#f5ebd8', (m) => [
      sphere(0.16, m, [-0.95, 2.28, 0.15]),
      sphere(0.18, m, [0.0, 2.22, 0.15]),
      sphere(0.16, m, [0.95, 2.28, 0.15]),
    ]);
    s.bulb([0.0, 2.22, 0.15], 0.13);

    // Climbing ivy on back wall
    const ivy = makePlantParts(-2.05, 0, -1.95, 0.9);
    s.part('ivy-pot', 'Wall Planter', 'Plants', '#e3d8ca', ivy.pot);
    s.part('ivy-leaves', 'Climbing Ivy', 'Plants', '#dce5da', ivy.leaves);
  },
});

/** 10. Retro Arcade Corner */
const retroArcadeCorner = defineScene({
  id: 'retro-arcade-corner',
  name: 'Retro Arcade Corner',
  subtitle: 'Arcade cabinets, claw machine & jukebox',
  description: 'A cozy neon-lit arcade nook with twin arcade cabinets, a plushie claw machine, classic jukebox, soda cooler, and stools.',
  previewGradient: ['#d4c8ee', '#f0c8dc'],
  accentLightPosition: [-0.2, 2.35, -1.75],
  defaultLighting: {
    ambientColor: '#7a72b8',
    ambientIntensity: 0.56,
    sunColor: '#c4b8ff',
    sunIntensity: 0.9,
    sunAzimuth: 40,
    sunElevation: 52,
    accentColor: '#ff70c8',
    accentIntensity: 2.8,
    accentEnabled: true,
    backdropColor: '#0e0b1a',
  },
  populate(s) {
    addCutawayWalls(s, { floorLabel: 'Arcade Carpet', leftLabel: 'Neon Left Wall', backLabel: 'Arcade Back Wall', wallHeight: 3.65 });

    // Retro carpet geometric pattern tiles
    s.part('carpet-pattern', 'Carpet Stripes', 'Decor', '#e4ddea', (m) => [
      box(3.4, 0.03, 0.28, m, [0.1, 0.015, 0.2]),
      box(3.4, 0.03, 0.28, m, [0.1, 0.015, 1.0]),
      box(3.4, 0.03, 0.28, m, [0.1, 0.015, 1.8]),
    ]);

    // Arcade Cabinet #1 (left back)
    s.part('arcade-1-body', 'Arcade Cabinet A', 'Furniture', '#e2dce8', (m) => [
      box(0.92, 2.15, 0.88, m, [-1.35, 1.08, -1.72]),
      box(0.94, 0.16, 0.45, m, [-1.35, 1.02, -1.16]),
    ]);
    s.part('arcade-1-screen', 'Cabinet A Screen', 'Lighting', '#dff0f2', (m) => [
      box(0.74, 0.58, 0.06, m, [-1.35, 1.48, -1.26], [-0.22, 0, 0]),
      box(0.78, 0.24, 0.06, m, [-1.35, 1.98, -1.26]),
    ], { roughness: 0.25 });
    s.part('arcade-1-controls', 'Joysticks A', 'Props', '#f0dfd8', (m) => [
      cylinder(0.02, 0.02, 0.12, 8, m, [-1.54, 1.15, -1.12]),
      sphere(0.045, m, [-1.54, 1.22, -1.12]),
      cylinder(0.04, 0.04, 0.03, 10, m, [-1.24, 1.11, -1.12]),
      cylinder(0.04, 0.04, 0.03, 10, m, [-1.12, 1.11, -1.12]),
    ]);

    // Arcade Cabinet #2 (center back)
    s.part('arcade-2-body', 'Arcade Cabinet B', 'Furniture', '#e8dce4', (m) => [
      box(0.92, 2.15, 0.88, m, [-0.15, 1.08, -1.72]),
      box(0.94, 0.16, 0.45, m, [-0.15, 1.02, -1.16]),
    ]);
    s.part('arcade-2-screen', 'Cabinet B Screen', 'Lighting', '#f2e0ec', (m) => [
      box(0.74, 0.58, 0.06, m, [-0.15, 1.48, -1.26], [-0.22, 0, 0]),
      box(0.78, 0.24, 0.06, m, [-0.15, 1.98, -1.26]),
    ], { roughness: 0.25 });

    // Plushie Claw Machine (right back)
    s.part('claw-base', 'Claw Machine', 'Furniture', '#e8dfec', (m) => [
      box(1.12, 0.96, 1.05, m, [1.35, 0.48, -1.65]),
      box(1.12, 0.26, 1.05, m, [1.35, 2.18, -1.65]),
      box(0.1, 1.12, 0.1, m, [0.84, 1.52, -1.18]),
      box(0.1, 1.12, 0.1, m, [1.86, 1.52, -1.18]),
      box(0.1, 1.12, 0.1, m, [0.84, 1.52, -2.12]),
      box(0.1, 1.12, 0.1, m, [1.86, 1.52, -2.12]),
    ]);
    s.part('claw-plushies', 'Claw Plushies', 'Friends', '#f2e4e8', (m) => [
      sphere(0.18, m, [1.12, 1.14, -1.55]),
      sphere(0.18, m, [1.46, 1.14, -1.48]),
      sphere(0.18, m, [1.62, 1.14, -1.78]),
      sphere(0.18, m, [1.28, 1.28, -1.75]),
      sphere(0.16, m, [1.38, 1.36, -1.58]),
    ]);

    // Classic glowing Jukebox on left wall
    s.part('jukebox-body', 'Classic Jukebox', 'Furniture', '#e6dcd4', (m) => [
      box(0.88, 1.48, 1.08, m, [-1.85, 0.74, 0.55]),
      cylinder(0.54, 0.54, 0.88, 18, m, [-1.85, 1.48, 0.55], [0, 0, Math.PI / 2]),
    ]);
    s.part('jukebox-trim', 'Jukebox Neon Arch', 'Lighting', '#f4e6d8', (m) => [
      torus(0.46, 0.06, m, [-1.38, 1.48, 0.55], [0, Math.PI / 2, 0]),
    ]);

    // Retro Soda Vending Machine on front-left
    s.part('soda-machine', 'Soda Machine', 'Furniture', '#ebe0dc', (m) => [
      box(0.76, 1.85, 0.92, m, [-1.88, 0.92, 1.82]),
    ]);
    s.part('soda-front', 'Soda Display Panel', 'Lighting', '#e8eef2', (m) => [
      box(0.06, 1.12, 0.68, m, [-1.48, 1.15, 1.82]),
    ], { roughness: 0.25 });

    // Two arcade chrome stools
    s.part('arcade-stools', 'Arcade Stools', 'Furniture', '#e6dce8', (m) => [
      cylinder(0.26, 0.26, 0.1, 18, m, [-1.35, 0.68, -0.45]),
      cylinder(0.04, 0.04, 0.64, 10, m, [-1.35, 0.32, -0.45]),
      cylinder(0.24, 0.26, 0.05, 16, m, [-1.35, 0.03, -0.45]),
      cylinder(0.26, 0.26, 0.1, 18, m, [-0.15, 0.68, -0.45]),
      cylinder(0.04, 0.04, 0.64, 10, m, [-0.15, 0.32, -0.45]),
      cylinder(0.24, 0.26, 0.05, 16, m, [-0.15, 0.03, -0.45]),
    ]);

    // Neon wall sign & star marquee above cabinets
    s.part('neon-sign', 'Neon Marquee Sign', 'Lighting', '#f4dff0', (m) => [
      box(2.15, 0.48, 0.1, m, [-0.2, 2.82, -2.35]),
    ]);
    s.bulb([-0.2, 2.75, -2.2], 0.13);

    // Token counter / snack table + soda cans
    s.part('snack-table', 'Snack Table', 'Furniture', '#e2dce6', (m) => [
      cylinder(0.54, 0.54, 0.08, 20, m, [1.35, 0.78, 1.15]),
      cylinder(0.06, 0.06, 0.76, 10, m, [1.35, 0.38, 1.15]),
      cylinder(0.32, 0.34, 0.06, 16, m, [1.35, 0.03, 1.15]),
    ]);
    s.part('soda-cans', 'Soda Cans & Cup', 'Props', '#f0e2dc', (m) => [
      cylinder(0.07, 0.07, 0.2, 12, m, [1.22, 0.92, 1.08]),
      cylinder(0.07, 0.07, 0.2, 12, m, [1.46, 0.92, 1.2]),
      cylinder(0.09, 0.07, 0.24, 12, m, [1.38, 0.94, 0.98]),
    ]);
    s.part('token-bucket', 'Token Bucket', 'Props', '#ede4d4', (m) => [
      cylinder(0.14, 0.11, 0.2, 14, m, [1.15, 0.92, 1.28]),
    ]);
  },
});

export const TOWN_SHOPS_SCENES: SceneDefinition[] = [
  bookshopNook,
  vinylRecordLounge,
  potteryStudio,
  flowerTeaStall,
  retroArcadeCorner,
];
