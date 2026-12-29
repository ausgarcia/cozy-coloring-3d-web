import type { SceneDefinition } from '../types';
import { box, cone, cylinder, sphere, torus } from './geometryHelpers';
import { addCutawayWalls, defineScene, makePlantParts, makeWindowFrame } from './sceneKit';

/** 1. Rainy Attic Loft */
const rainyAtticLoft = defineScene({
  id: 'rainy-attic-loft',
  name: 'Rainy Attic Loft',
  subtitle: 'Skylight rafters, loft bed & vinyl nook',
  description: 'A snug timber-rafter attic with a skylight, quilted bed, vintage trunk, record player, and glowing fairy lights.',
  previewGradient: ['#d8cfc4', '#b8c4d8'],
  accentLightPosition: [-1.45, 2.2, -1.35],
  defaultLighting: {
    ambientColor: '#d9e3f5',
    ambientIntensity: 0.66,
    sunColor: '#e4eeff',
    sunIntensity: 1.15,
    sunAzimuth: 38,
    sunElevation: 58,
    accentColor: '#ffbe6b',
    accentIntensity: 2.2,
    accentEnabled: true,
    backdropColor: '#101424',
  },
  populate(s) {
    const atticWin = { center: 0.55, width: 1.72, yCenter: 2.25, height: 1.32 };
    addCutawayWalls(s, {
      floorLabel: 'Attic Planks',
      leftLabel: 'Gable Wall',
      backLabel: 'Skylight Wall',
      wallHeight: 3.7,
      backWindow: atticWin,
    });

    // Exposed roof rafters
    s.part('rafters', 'Timber Rafters', 'Room', '#ddd3c6', (m) => [
      box(0.22, 0.22, 5.2, m, [-2.15, 3.45, 0]),
      box(0.22, 0.22, 5.2, m, [-0.85, 3.62, 0]),
      box(5.2, 0.22, 0.22, m, [0, 3.45, -2.15]),
      box(5.2, 0.18, 0.18, m, [0, 3.55, -0.55]),
      box(5.2, 0.18, 0.18, m, [0, 3.55, 1.05]),
    ]);

    // Skylight window frame & translucent rainy glass
    s.part('skylight-frame', 'Skylight Frame', 'Room', '#e0d6c8', (m) => makeWindowFrame('back', atticWin, m));
    s.part('skylight-glass', 'Rainy Sky Glass', 'Room', '#dce4ec', (m) => [
      box(1.72, 1.32, 0.04, m, [0.55, 2.25, -2.55]),
    ], { roughness: 0.22, opacity: 0.28 });

    // Braided oval rug
    s.part('rug', 'Braided Rug', 'Decor', '#ece3d8', (m) => [
      cylinder(1.55, 1.55, 0.05, 32, m, [0.55, 0.025, 0.7]),
    ], { roughness: 0.95 });

    // Cozy bed frame + headboard
    s.part('bed-frame', 'Bed Frame', 'Furniture', '#dfd5c7', (m) => [
      box(2.1, 0.32, 2.65, m, [-1.2, 0.28, -0.85]),
      box(2.15, 1.1, 0.16, m, [-1.2, 0.85, -2.14]),
      box(0.12, 0.45, 0.12, m, [-2.18, 0.22, 0.42]),
      box(0.12, 0.45, 0.12, m, [-0.22, 0.22, 0.42]),
    ]);
    s.part('mattress', 'Mattress Sheet', 'Furniture', '#f3eee7', (m) => [
      box(1.94, 0.28, 2.48, m, [-1.2, 0.56, -0.85]),
    ], { roughness: 0.92 });
    s.part('quilt', 'Patchwork Quilt', 'Decor', '#eae0d4', (m) => [
      box(2.02, 0.24, 1.72, m, [-1.2, 0.66, -0.44]),
      box(0.14, 0.34, 1.66, m, [-0.18, 0.55, -0.44]),
    ], { roughness: 0.94 });
    s.part('pillows', 'Bed Pillows', 'Decor', '#f5f0e8', (m) => [
      box(0.8, 0.24, 0.48, m, [-1.62, 0.82, -1.78], [0.16, 0.06, 0]),
      box(0.8, 0.24, 0.48, m, [-0.76, 0.82, -1.78], [0.16, -0.08, 0]),
    ], { roughness: 0.95 });
    s.part('throw-blanket', 'Folded Throw', 'Decor', '#e4d9cb', (m) => [
      box(1.98, 0.12, 0.56, m, [-1.2, 0.8, 0.12]),
    ], { roughness: 0.95 });

    // Vintage travel trunk at foot of bed
    s.part('trunk', 'Vintage Trunk', 'Furniture', '#dfd4c6', (m) => [
      box(1.42, 0.62, 0.68, m, [-1.15, 0.31, 1.15]),
      box(1.46, 0.1, 0.72, m, [-1.15, 0.64, 1.15]),
    ]);
    s.part('trunk-straps', 'Trunk Straps', 'Props', '#d8cec0', (m) => [
      box(0.12, 0.68, 0.73, m, [-1.55, 0.34, 1.15]),
      box(0.12, 0.68, 0.73, m, [-0.75, 0.34, 1.15]),
      box(0.2, 0.14, 0.06, m, [-1.15, 0.55, 1.5]),
    ], { metalness: 0.2 });

    // Record console table + vinyl player
    s.part('console', 'Vinyl Console', 'Furniture', '#e2d7c9', (m) => [
      box(1.5, 0.1, 0.72, m, [1.25, 0.88, -1.85]),
      box(1.42, 0.42, 0.64, m, [1.25, 0.64, -1.85]),
      box(0.08, 0.44, 0.08, m, [0.58, 0.22, -2.14]),
      box(0.08, 0.44, 0.08, m, [1.92, 0.22, -2.14]),
      box(0.08, 0.44, 0.08, m, [0.58, 0.22, -1.56]),
      box(0.08, 0.44, 0.08, m, [1.92, 0.22, -1.56]),
    ]);
    s.part('turntable', 'Record Player', 'Props', '#e8e1d8', (m) => [
      box(0.68, 0.14, 0.52, m, [1.1, 1.0, -1.84]),
      cylinder(0.2, 0.2, 0.04, 24, m, [1.05, 1.09, -1.84]),
    ]);
    s.part('vinyl-stack', 'Vinyl Records', 'Props', '#e1d8cc', (m) => [
      box(0.08, 0.34, 0.36, m, [0.78, 0.64, -1.84]),
      box(0.08, 0.34, 0.36, m, [0.9, 0.64, -1.84]),
      box(0.08, 0.34, 0.36, m, [1.02, 0.64, -1.84]),
      box(0.08, 0.34, 0.36, m, [1.14, 0.64, -1.84]),
    ]);

    // Floor beanbag + low tea table + steaming mug
    s.part('beanbag', 'Floor Beanbag', 'Furniture', '#ebe2d6', (m) => [
      sphere(0.68, m, [1.55, 0.44, 0.85], [1.1, 0.72, 1.05]),
      sphere(0.45, m, [1.72, 0.72, 0.65], [0.9, 0.9, 0.8]),
    ], { roughness: 0.92 });
    s.part('tea-tray', 'Low Tea Table', 'Furniture', '#e0d6c8', (m) => [
      cylinder(0.46, 0.46, 0.07, 22, m, [0.42, 0.36, 0.95]),
      cylinder(0.06, 0.08, 0.34, 10, m, [0.42, 0.17, 0.95]),
    ]);
    s.part('tea-mug', 'Cocoa Mug', 'Props', '#f1ebe2', (m) => [
      cylinder(0.1, 0.09, 0.18, 14, m, [0.38, 0.48, 0.92]),
      torus(0.055, 0.02, m, [0.49, 0.48, 0.92]),
    ], { roughness: 0.4 });

    // Hanging pendant lantern & wall pennant
    s.part('hanging-lamp', 'Attic Pendant', 'Lighting', '#f2e8da', (m) => [
      cylinder(0.025, 0.025, 1.15, 8, m, [-1.45, 2.95, -1.35]),
      cone(0.32, 0.28, 18, m, [-1.45, 2.34, -1.35]),
    ]);
    s.bulb([-1.45, 2.18, -1.35], 0.12);

    // Wall shelf + books + framed art
    s.part('wall-shelf', 'Wall Shelf', 'Furniture', '#dfd5c7', (m) => [
      box(0.28, 0.08, 1.5, m, [-2.26, 2.15, 0.65]),
    ]);
    s.part('shelf-books', 'Shelf Books', 'Props', '#e7ded2', (m) => [
      box(0.2, 0.32, 0.1, m, [-2.25, 2.35, 0.15]),
      box(0.2, 0.28, 0.1, m, [-2.25, 2.33, 0.28]),
      box(0.2, 0.34, 0.1, m, [-2.25, 2.36, 0.41]),
      box(0.2, 0.26, 0.1, m, [-2.25, 2.32, 0.54]),
      box(0.2, 0.3, 0.1, m, [-2.25, 2.34, 0.72], [0.22, 0, 0]),
    ]);
    s.part('wall-art', 'Framed Poster', 'Decor', '#ede6dc', (m) => [
      box(0.06, 0.9, 0.72, m, [-2.37, 2.35, -1.05]),
    ]);

    // Potted fern in corner
    const plant = makePlantParts(1.92, 0, -0.55, 0.95);
    s.part('fern-pot', 'Corner Planter', 'Plants', '#e3d9cc', plant.pot);
    s.part('fern-leaves', 'Attic Fern', 'Plants', '#e0e6dc', plant.leaves);

    // Cozy sleeping dog on rug
    s.part('dog', 'Sleeping Pup', 'Friends', '#ede4d8', (m) => [
      sphere(0.32, m, [0.35, 0.24, 0.05], [1.25, 0.72, 0.92]),
      sphere(0.19, m, [0.68, 0.32, 0.08]),
      box(0.09, 0.14, 0.06, m, [0.66, 0.42, 0.22], [0, 0, 0.35]),
      box(0.09, 0.14, 0.06, m, [0.66, 0.42, -0.06], [0, 0, 0.35]),
    ]);
  },
});

/** 2. Sunlit Greenhouse */
const sunlitGreenhouse = defineScene({
  id: 'sunlit-greenhouse',
  name: 'Sunlit Greenhouse',
  subtitle: 'Glass beams, potting bench & lush ferns',
  description: 'A glass-framed conservatory filled with tiered plant stands, hanging baskets, terracotta pots, and a warm hanging lantern.',
  previewGradient: ['#d7e8d8', '#f2e4c8'],
  accentLightPosition: [0.0, 2.65, -0.2],
  defaultLighting: {
    ambientColor: '#eef8e8',
    ambientIntensity: 0.78,
    sunColor: '#fff6d6',
    sunIntensity: 1.45,
    sunAzimuth: 52,
    sunElevation: 58,
    accentColor: '#ffd27d',
    accentIntensity: 1.7,
    accentEnabled: true,
    backdropColor: '#0e1918',
  },
  populate(s) {
    // Flagstone greenhouse floor
    s.part('floor', 'Stone Floor', 'Room', '#e2dfd8', (m) => [
      box(5.4, 0.36, 5.4, m, [0, -0.18, 0]),
    ], { roughness: 0.9 });
    s.part('floor-tiles', 'Stepping Stones', 'Room', '#ebe6dc', (m) => [
      box(1.1, 0.05, 1.1, m, [-1.0, 0.025, 1.2]),
      box(1.1, 0.05, 1.1, m, [0.35, 0.025, 0.95]),
      box(1.1, 0.05, 1.1, m, [1.5, 0.025, 1.35]),
      box(1.1, 0.05, 1.1, m, [-0.15, 0.025, -0.25]),
      box(1.1, 0.05, 1.1, m, [1.15, 0.025, -0.1]),
    ]);

    // Low brick knee walls + glasshouse iron framing
    s.part('knee-wall', 'Brick Knee Wall', 'Room', '#e5dbd0', (m) => [
      box(0.32, 1.05, 5.4, m, [-2.54, 0.525, 0]),
      box(5.4, 1.05, 0.32, m, [0, 0.525, -2.54]),
    ]);
    s.part('iron-frame', 'Glasshouse Frame', 'Room', '#d9dfd9', (m) => [
      box(0.14, 2.55, 0.14, m, [-2.52, 2.32, -2.52]),
      box(0.14, 2.55, 0.14, m, [-2.52, 2.32, -0.85]),
      box(0.14, 2.55, 0.14, m, [-2.52, 2.32, 0.85]),
      box(0.14, 2.55, 0.14, m, [-2.52, 2.32, 2.52]),
      box(0.14, 2.55, 0.14, m, [-0.85, 2.32, -2.52]),
      box(0.14, 2.55, 0.14, m, [0.85, 2.32, -2.52]),
      box(0.14, 2.55, 0.14, m, [2.52, 2.32, -2.52]),
      box(0.16, 0.16, 5.2, m, [-2.52, 3.55, 0]),
      box(5.2, 0.16, 0.16, m, [0, 3.55, -2.52]),
      box(0.12, 0.12, 5.1, m, [-0.9, 3.65, 0]),
      box(0.12, 0.12, 5.1, m, [0.85, 3.65, 0]),
    ], { metalness: 0.25 });
    s.part('glass-panes', 'Glass Panes', 'Room', '#e2ecef', (m) => [
      box(0.04, 2.4, 5.0, m, [-2.54, 2.3, 0]),
      box(5.0, 2.4, 0.04, m, [0, 2.3, -2.54]),
    ], { roughness: 0.2, opacity: 0.24 });

    // Wooden potting bench along back wall
    s.part('potting-bench', 'Potting Bench', 'Furniture', '#e0d5c5', (m) => [
      box(2.45, 0.12, 0.96, m, [-0.75, 1.02, -1.78]),
      box(2.35, 0.08, 0.84, m, [-0.75, 0.36, -1.78]),
      box(2.45, 0.36, 0.1, m, [-0.75, 1.24, -2.22]),
      box(0.1, 1.0, 0.1, m, [-1.9, 0.5, -2.2]),
      box(0.1, 1.0, 0.1, m, [0.4, 0.5, -2.2]),
      box(0.1, 1.0, 0.1, m, [-1.9, 0.5, -1.36]),
      box(0.1, 1.0, 0.1, m, [0.4, 0.5, -1.36]),
    ]);

    // Soil bag + trowel + seed packets on bench
    s.part('soil-bag', 'Potting Soil Bag', 'Props', '#ded5c8', (m) => [
      box(0.62, 0.44, 0.46, m, [-1.45, 0.62, -1.78], [0, 0.12, 0]),
    ]);
    s.part('watering-can', 'Watering Can', 'Props', '#e6ded2', (m) => [
      cylinder(0.2, 0.24, 0.36, 16, m, [-0.25, 1.26, -1.72]),
      cylinder(0.035, 0.055, 0.44, 10, m, [0.05, 1.34, -1.62], [0, 0, -0.78]),
      torus(0.13, 0.025, m, [-0.46, 1.28, -1.72]),
    ], { metalness: 0.2 });
    s.part('terrarium', 'Glass Terrarium', 'Decor', '#e4ecea', (m) => [
      cylinder(0.28, 0.28, 0.44, 8, m, [-1.35, 1.3, -1.72]),
      cone(0.28, 0.2, 8, m, [-1.35, 1.62, -1.72]),
    ], { roughness: 0.25 });
    s.part('seed-pots', 'Bench Seedlings', 'Plants', '#e3d8ca', (m) => [
      cylinder(0.13, 0.1, 0.2, 12, m, [-0.82, 1.18, -1.86]),
      cylinder(0.13, 0.1, 0.2, 12, m, [-0.55, 1.18, -1.92]),
      cylinder(0.13, 0.1, 0.2, 12, m, [-0.82, 1.18, -1.56]),
    ]);
    s.part('seed-sprouts', 'Bench Sprouts', 'Plants', '#dfe6da', (m) => [
      sphere(0.13, m, [-0.82, 1.34, -1.86]),
      sphere(0.11, m, [-0.55, 1.34, -1.92]),
      sphere(0.14, m, [-0.82, 1.35, -1.56]),
    ]);

    // Tiered plant stand on left wall
    s.part('plant-stand', 'Tiered Plant Stand', 'Furniture', '#dfd5c6', (m) => [
      box(0.86, 0.08, 2.2, m, [-1.85, 0.52, 0.65]),
      box(0.56, 0.08, 2.2, m, [-2.0, 1.04, 0.65]),
      box(0.08, 1.04, 0.08, m, [-2.22, 0.52, -0.38]),
      box(0.08, 1.04, 0.08, m, [-2.22, 0.52, 1.68]),
      box(0.08, 0.52, 0.08, m, [-1.48, 0.26, -0.38]),
      box(0.08, 0.52, 0.08, m, [-1.48, 0.26, 1.68]),
    ]);

    // Lush plants on stand
    s.part('stand-pots', 'Terracotta Pots', 'Plants', '#e6d8ca', (m) => [
      cylinder(0.18, 0.14, 0.26, 14, m, [-1.96, 1.21, 0.02]),
      cylinder(0.18, 0.14, 0.26, 14, m, [-1.96, 1.21, 0.68]),
      cylinder(0.18, 0.14, 0.26, 14, m, [-1.96, 1.21, 1.32]),
      cylinder(0.2, 0.15, 0.28, 14, m, [-1.64, 0.7, 0.35]),
      cylinder(0.2, 0.15, 0.28, 14, m, [-1.64, 0.7, 1.05]),
    ]);
    s.part('stand-foliage', 'Succulents & Ferns', 'Plants', '#dfe7dc', (m) => [
      sphere(0.24, m, [-1.96, 1.48, 0.02], [1.1, 0.85, 1.1]),
      cone(0.2, 0.42, 10, m, [-1.96, 1.54, 0.68]),
      sphere(0.25, m, [-1.96, 1.48, 1.32], [1.2, 0.9, 1.0]),
      sphere(0.24, m, [-1.64, 0.98, 0.35], [1.1, 0.8, 1.1]),
      sphere(0.22, m, [-1.64, 0.98, 1.05], [1.0, 1.1, 1.0]),
    ]);

    // Big citrus tree in right back corner
    s.part('tree-pot', 'Tree Planter', 'Plants', '#e2d7c8', (m) => [
      cylinder(0.48, 0.36, 0.62, 18, m, [1.55, 0.31, -1.5]),
      cylinder(0.52, 0.5, 0.1, 18, m, [1.55, 0.62, -1.5]),
    ]);
    s.part('tree-trunk', 'Citrus Trunk', 'Plants', '#dfd4c6', (m) => [
      cylinder(0.1, 0.14, 1.35, 12, m, [1.55, 1.25, -1.5]),
    ]);
    s.part('tree-canopy', 'Citrus Canopy', 'Plants', '#dde6d9', (m) => [
      sphere(0.66, m, [1.55, 2.15, -1.5], [1.15, 0.95, 1.1]),
      sphere(0.48, m, [1.18, 2.02, -1.2], [1.0, 0.9, 1.0]),
      sphere(0.48, m, [1.9, 2.04, -1.72], [1.0, 0.9, 1.0]),
    ]);
    s.part('citrus-fruit', 'Lemons & Oranges', 'Plants', '#f2e8d4', (m) => [
      sphere(0.11, m, [1.15, 1.98, -0.82]),
      sphere(0.11, m, [1.72, 2.24, -0.98]),
      sphere(0.11, m, [1.35, 2.38, -1.25]),
      sphere(0.11, m, [1.98, 1.98, -1.28]),
      sphere(0.11, m, [1.55, 1.84, -0.96]),
    ]);

    // Cozy wicker chair + cushion + mini wheelbarrow
    s.part('garden-chair', 'Wicker Chair', 'Furniture', '#e6dccd', (m) => [
      // Round seat
      cylinder(0.46, 0.42, 0.1, 18, m, [1.45, 0.52, 0.65]),
      // 4 legs
      cylinder(0.045, 0.04, 0.52, 8, m, [1.2, 0.26, 0.4]),
      cylinder(0.045, 0.04, 0.52, 8, m, [1.7, 0.26, 0.4]),
      cylinder(0.045, 0.04, 0.52, 8, m, [1.2, 0.26, 0.9]),
      cylinder(0.045, 0.04, 0.52, 8, m, [1.7, 0.26, 0.9]),
      // Open slatted curved backrest facing into the greenhouse (-X, -Z)
      box(0.08, 0.58, 0.12, m, [1.82, 0.84, 0.65], [0, 0, -0.14]),
      box(0.08, 0.56, 0.12, m, [1.73, 0.83, 0.93], [0, -0.58, -0.14]),
      box(0.12, 0.58, 0.08, m, [1.45, 0.84, 1.02], [0.14, 0, 0]),
      box(0.08, 0.52, 0.1, m, [1.74, 0.8, 0.38], [0, 0.55, -0.1]),
      box(0.1, 0.52, 0.08, m, [1.18, 0.8, 0.94], [0.1, -0.55, 0]),
      // Top wicker rim connecting the backrest posts
      box(0.1, 0.08, 0.62, m, [1.84, 1.12, 0.68], [0, 0, 0]),
      box(0.62, 0.08, 0.1, m, [1.48, 1.12, 1.04], [0, 0, 0]),
      box(0.1, 0.08, 0.34, m, [1.72, 1.12, 0.92], [0, 0.78, 0]),
    ]);
    s.part('chair-cushion', 'Chair Cushion', 'Decor', '#f1e9dd', (m) => [
      cylinder(0.39, 0.4, 0.12, 18, m, [1.44, 0.62, 0.65]),
    ], { roughness: 0.92 });

    // Wooden garden crate + potted bonsai tree with visible gnarled stem
    s.part('garden-crate', 'Garden Crate', 'Props', '#dfd4c6', (m) => [
      box(0.88, 0.42, 0.62, m, [-0.15, 0.21, 1.55], [0, 0.22, 0]),
      // Soil mound & gnarled bonsai trunk rising into the canopy
      cylinder(0.24, 0.28, 0.08, 12, m, [-0.15, 0.44, 1.55]),
      cylinder(0.065, 0.095, 0.36, 10, m, [-0.15, 0.62, 1.55], [0.08, 0, -0.14]),
      cylinder(0.045, 0.06, 0.22, 8, m, [-0.04, 0.72, 1.52], [0, 0, -0.52]),
    ]);
    const cratePlant = makePlantParts(-0.15, 0.36, 1.55, 0.72);
    s.part('crate-flowers', 'Potted Blooms', 'Plants', '#eee3da', cratePlant.leaves);

    // Hanging planter baskets + central lantern
    s.part('hanging-baskets', 'Hanging Planters', 'Plants', '#e3d8ca', (m) => [
      cylinder(0.28, 0.18, 0.24, 14, m, [-0.9, 2.75, 0.6]),
      cylinder(0.02, 0.02, 0.85, 6, m, [-0.9, 3.22, 0.6]),
      cylinder(0.28, 0.18, 0.24, 14, m, [0.85, 2.75, -0.8]),
      cylinder(0.02, 0.02, 0.85, 6, m, [0.85, 3.22, -0.8]),
    ]);
    s.part('hanging-vines', 'Trailing Vines', 'Plants', '#dce6d8', (m) => [
      sphere(0.3, m, [-0.9, 2.95, 0.6], [1.15, 0.8, 1.15]),
      sphere(0.28, m, [0.85, 2.95, -0.8], [1.15, 0.8, 1.15]),
    ]);
    s.part('lantern', 'Conservatory Lantern', 'Lighting', '#ede4d6', (m) => [
      cylinder(0.025, 0.025, 0.9, 8, m, [0.0, 3.25, -0.2]),
      cylinder(0.22, 0.18, 0.34, 8, m, [0.0, 2.68, -0.2]),
      cone(0.26, 0.16, 8, m, [0.0, 2.92, -0.2]),
    ]);
    s.bulb([0.0, 2.66, -0.2], 0.13);
  },
});

/** 3. Fireside Cabin */
const firesideCabin = defineScene({
  id: 'fireside-cabin',
  name: 'Fireside Cabin',
  subtitle: 'Stone hearth, log walls & cocoa chair',
  description: 'A warm mountain timber cabin with a crackling stone fireplace, firewood stack, plush wingback chair, and woven rug.',
  previewGradient: ['#f0d3b8', '#c8b8a8'],
  accentLightPosition: [-0.2, 0.85, -1.65],
  defaultLighting: {
    ambientColor: '#ffdcb8',
    ambientIntensity: 0.56,
    sunColor: '#ffbe82',
    sunIntensity: 1.1,
    sunAzimuth: 30,
    sunElevation: 42,
    accentColor: '#ff8a3d',
    accentIntensity: 3.4,
    accentEnabled: true,
    backdropColor: '#14111a',
  },
  populate(s) {
    const cabinWin = { center: 0.35, width: 1.42, yCenter: 2.05, height: 1.28 };
    addCutawayWalls(s, {
      floorLabel: 'Pine Planks',
      leftLabel: 'Log Left Wall',
      backLabel: 'Log Back Wall',
      wallHeight: 3.65,
      leftWindow: cabinWin,
    });

    // Consistent horizontal timber beams on BOTH walls (lower dado rail below window + top crown beam above window)
    s.part('log-trim', 'Timber Beams', 'Room', '#ddd1c2', (m) => [
      // Left wall: lower beam (y=0.95) & top crown beam (y=3.45)
      cylinder(0.13, 0.13, 5.2, 10, m, [-2.38, 0.95, 0], [Math.PI / 2, 0, 0]),
      cylinder(0.13, 0.13, 5.2, 10, m, [-2.38, 3.45, 0], [Math.PI / 2, 0, 0]),
      // Back wall: matching lower beam (flanking the stone fireplace) & top crown beam (y=3.45)
      cylinder(0.13, 0.13, 1.5, 10, m, [-1.8, 0.95, -2.38], [0, 0, Math.PI / 2]),
      cylinder(0.13, 0.13, 2.0, 10, m, [1.62, 0.95, -2.38], [0, 0, Math.PI / 2]),
      cylinder(0.13, 0.13, 5.2, 10, m, [0, 3.45, -2.38], [0, 0, Math.PI / 2]),
    ]);

    // Stone fireplace hearth & chimney with a real recessed open firebox
    s.part('hearth', 'Stone Fireplace', 'Room', '#dfdcd8', (m) => [
      // Raised stone hearth slab
      box(1.9, 0.24, 1.15, m, [-0.2, 0.12, -1.85]),
      // Left & right stone surround pillars flanking the open firebox
      box(0.4, 1.52, 0.88, m, [-0.825, 1.0, -1.96]),
      box(0.4, 1.52, 0.88, m, [0.425, 1.0, -1.96]),
      // Stone lintel above the firebox opening (y=1.10..1.76)
      box(1.65, 0.66, 0.88, m, [-0.2, 1.43, -1.96]),
      // Recessed stone back wall of the firebox
      box(0.88, 0.9, 0.16, m, [-0.2, 0.68, -2.32]),
      // Chimney breast above mantel
      box(1.12, 2.0, 0.72, m, [-0.2, 2.65, -2.02]),
    ], { roughness: 0.92 });
    s.part('mantel', 'Wood Mantel', 'Furniture', '#ded2c3', (m) => [
      box(1.86, 0.16, 0.98, m, [-0.2, 1.78, -1.92]),
    ]);
    s.part('firebox', 'Firebox & Logs', 'Lighting', '#d4cdc6', (m) => [
      // Recessed iron fireback + hearth grate + crossed firewood logs inside the opening
      box(0.82, 0.82, 0.06, m, [-0.2, 0.66, -2.2]),
      box(0.66, 0.05, 0.34, m, [-0.2, 0.27, -1.82]),
      cylinder(0.085, 0.085, 0.6, 10, m, [-0.2, 0.37, -1.82], [0, 0.32, Math.PI / 2]),
      cylinder(0.085, 0.085, 0.6, 10, m, [-0.2, 0.43, -1.86], [0, -0.35, Math.PI / 2]),
    ]);
    s.part('flames', 'Crackling Fire', 'Lighting', '#f7e5c6', (m) => [
      cone(0.2, 0.46, 8, m, [-0.2, 0.68, -1.82]),
      cone(0.14, 0.34, 8, m, [-0.35, 0.6, -1.78], [0, 0, 0.2]),
      cone(0.14, 0.34, 8, m, [-0.05, 0.6, -1.78], [0, 0, -0.2]),
    ]);

    // Firewood rack + logs beside hearth
    s.part('wood-rack', 'Firewood Rack', 'Props', '#dbd2c7', (m) => [
      box(0.08, 0.85, 0.55, m, [0.95, 0.42, -1.95]),
      box(0.08, 0.85, 0.55, m, [1.65, 0.42, -1.95]),
      box(0.76, 0.08, 0.55, m, [1.3, 0.1, -1.95]),
    ], { metalness: 0.25 });
    s.part('stacked-logs', 'Stacked Firewood', 'Props', '#e2d6c7', (m) => [
      cylinder(0.11, 0.11, 0.58, 10, m, [1.14, 0.26, -1.95], [Math.PI / 2, 0, 0]),
      cylinder(0.11, 0.11, 0.58, 10, m, [1.38, 0.26, -1.95], [Math.PI / 2, 0, 0]),
      cylinder(0.11, 0.11, 0.58, 10, m, [1.26, 0.46, -1.95], [Math.PI / 2, 0, 0]),
      cylinder(0.11, 0.11, 0.58, 10, m, [1.48, 0.46, -1.95], [Math.PI / 2, 0, 0]),
    ]);

    // Pine window on left wall (real cut-through opening + hollow frame + translucent glass)
    s.part('cabin-window', 'Cabin Window', 'Room', '#e0d6c8', (m) => makeWindowFrame('left', cabinWin, m));
    s.part('snow-view', 'Snowy Pine View', 'Room', '#dde5ee', (m) => [
      box(0.04, 1.28, 1.42, m, [-2.55, 2.05, 0.35]),
    ], { roughness: 0.25, opacity: 0.26 });

    // Woven cabin rug
    s.part('cabin-rug', 'Woven Cabin Rug', 'Decor', '#ece3d7', (m) => [
      box(2.8, 0.05, 2.2, m, [0.15, 0.025, 0.65]),
    ], { roughness: 0.96 });

    // Plush wingback armchair + ottoman + plaid throw (exact rotated local frame facing the hearth)
    const chX = -1.15;
    const chZ = 0.85;
    const chRy = -0.4;
    const chCos = Math.cos(chRy);
    const chSin = Math.sin(chRy);
    const chPt = (lx: number, ly: number, lz: number): [number, number, number] => [
      chX + lx * chCos + lz * chSin,
      ly,
      chZ - lx * chSin + lz * chCos,
    ];
    s.part('wingback', 'Wingback Chair', 'Furniture', '#eae0d4', (m) => [
      // Seat cushion + base
      box(1.16, 0.36, 1.06, m, chPt(0, 0.42, 0), [0, chRy, 0]),
      // High wingback backrest
      box(1.16, 1.02, 0.24, m, chPt(0, 0.94, 0.44), [0, chRy, 0]),
      // Left & right armrests
      box(0.22, 0.62, 0.98, m, chPt(-0.49, 0.64, 0.04), [0, chRy, 0]),
      box(0.22, 0.62, 0.98, m, chPt(0.49, 0.64, 0.04), [0, chRy, 0]),
      // 4 sturdy wooden feet
      cylinder(0.06, 0.045, 0.24, 8, m, chPt(-0.44, 0.12, -0.38)),
      cylinder(0.06, 0.045, 0.24, 8, m, chPt(0.44, 0.12, -0.38)),
      cylinder(0.06, 0.045, 0.24, 8, m, chPt(-0.44, 0.12, 0.38)),
      cylinder(0.06, 0.045, 0.24, 8, m, chPt(0.44, 0.12, 0.38)),
    ], { roughness: 0.9 });
    s.part('chair-pillow', 'Cabin Pillow', 'Decor', '#f3ece2', (m) => [
      box(0.46, 0.42, 0.18, m, chPt(0, 0.8, 0.22), [-0.16, chRy, 0]),
    ], { roughness: 0.95 });
    s.part('ottoman', 'Footstool Ottoman', 'Furniture', '#e8dfd3', (m) => [
      box(0.76, 0.28, 0.58, m, chPt(0, 0.3, -1.02), [0, chRy, 0]),
      cylinder(0.045, 0.04, 0.16, 8, m, chPt(-0.28, 0.08, -1.22)),
      cylinder(0.045, 0.04, 0.16, 8, m, chPt(0.28, 0.08, -1.22)),
      cylinder(0.045, 0.04, 0.16, 8, m, chPt(-0.28, 0.08, -0.82)),
      cylinder(0.045, 0.04, 0.16, 8, m, chPt(0.28, 0.08, -0.82)),
    ], { roughness: 0.9 });

    // Rustic log coffee table + cocoa pot + 2 mugs
    s.part('coffee-table', 'Log Side Table', 'Furniture', '#dfd4c5', (m) => [
      cylinder(0.48, 0.5, 0.52, 18, m, [0.95, 0.26, 0.9]),
    ]);
    s.part('cocoa-pot', 'Enamel Cocoa Pot', 'Props', '#eae2d8', (m) => [
      cylinder(0.14, 0.18, 0.32, 14, m, [0.9, 0.68, 0.86]),
      cone(0.14, 0.08, 14, m, [0.9, 0.88, 0.86]),
    ], { roughness: 0.38 });
    s.part('cocoa-mugs', 'Cocoa Mugs', 'Props', '#f2ece4', (m) => [
      cylinder(0.09, 0.08, 0.16, 12, m, [1.14, 0.6, 0.96]),
      cylinder(0.09, 0.08, 0.16, 12, m, [0.76, 0.6, 1.12]),
    ], { roughness: 0.4 });

    // Mantel clock + framed landscape + pine wreath
    s.part('mantel-clock', 'Mantel Clock', 'Props', '#e6ddd0', (m) => [
      box(0.42, 0.36, 0.2, m, [-0.2, 2.04, -1.85]),
      cylinder(0.12, 0.12, 0.04, 16, m, [-0.2, 2.05, -1.74], [Math.PI / 2, 0, 0]),
    ]);
    s.part('wreath', 'Pine Wreath', 'Decor', '#dfe6da', (m) => [
      torus(0.36, 0.11, m, [-0.2, 2.85, -1.64]),
    ]);
    s.part('candles', 'Mantel Candles', 'Lighting', '#f5eee4', (m) => [
      cylinder(0.06, 0.06, 0.26, 10, m, [-0.82, 1.99, -1.82]),
      cylinder(0.06, 0.06, 0.18, 10, m, [-0.66, 1.95, -1.78]),
      cylinder(0.06, 0.06, 0.24, 10, m, [0.46, 1.98, -1.82]),
    ]);

    // Bookcase & books on right wall
    s.part('cabin-shelf', 'Timber Hutch', 'Furniture', '#dfd3c4', (m) => [
      box(0.68, 1.65, 1.05, m, [1.95, 0.82, -0.35]),
    ]);
    s.part('hutch-jars', 'Cabin Jars & Books', 'Props', '#ece3d8', (m) => [
      cylinder(0.12, 0.12, 0.26, 12, m, [1.95, 1.78, -0.6]),
      cylinder(0.1, 0.1, 0.22, 12, m, [1.95, 1.76, -0.3]),
      box(0.34, 0.22, 0.26, m, [1.95, 1.76, 0.0]),
    ]);

    // Indoor mini pine tree
    const pine = makePlantParts(-1.82, 0, -1.75, 0.9);
    s.part('pine-pot', 'Corner Basket', 'Plants', '#e3d8ca', pine.pot);
    s.part('pine-needles', 'Mini Pine', 'Plants', '#dce5da', (m) => [
      cone(0.45, 0.72, 12, m, [-1.82, 0.82, -1.75]),
      cone(0.36, 0.64, 12, m, [-1.82, 1.24, -1.75]),
      cone(0.24, 0.5, 12, m, [-1.82, 1.62, -1.75]),
    ]);
  },
});

/** 4. Rooftop Stargazing Deck */
const rooftopStargazing = defineScene({
  id: 'rooftop-stargazing',
  name: 'Rooftop Stargazing',
  subtitle: 'Brass telescope, string lights & lounge',
  description: 'A twilight rooftop terrace with wooden decking, a brass telescope, floor cushions, thermos tray, and warm lantern posts.',
  previewGradient: ['#c8d0ea', '#f0d8b8'],
  accentLightPosition: [-1.1, 2.28, -1.1],
  accentLightPositions: [
    // Evenly distributed along both strands (slightly inward so light washes parapet & deck evenly)
    [-1.85, 2.22, -1.25],
    [-1.85, 2.14, -0.35],
    [-1.85, 2.14, 0.55],
    [-1.85, 2.22, 1.45],
    [-1.25, 2.22, -1.85],
    [-0.35, 2.14, -1.85],
    [0.55, 2.14, -1.85],
    [1.45, 2.22, -1.85],
  ],
  defaultLighting: {
    ambientColor: '#7f93c8',
    ambientIntensity: 0.55,
    sunColor: '#b7ceff',
    sunIntensity: 0.95,
    sunAzimuth: 220,
    sunElevation: 48,
    accentColor: '#ffcb70',
    accentIntensity: 2.8,
    accentEnabled: true,
    backdropColor: '#0b0f1e',
  },
  populate(s) {
    // Rooftop timber deck & stone parapet walls
    s.part('deck', 'Timber Deck', 'Room', '#e2d9cd', (m) => [
      box(5.4, 0.36, 5.4, m, [0, -0.18, 0]),
    ], { roughness: 0.85 });
    s.part('parapet-left', 'Left Parapet', 'Room', '#e8e2da', (m) => [
      box(0.36, 1.25, 5.4, m, [-2.52, 0.625, 0]),
      box(0.46, 0.14, 5.48, m, [-2.52, 1.3, 0]),
    ]);
    s.part('parapet-back', 'Back Parapet', 'Room', '#e6e0d8', (m) => [
      box(5.4, 1.25, 0.36, m, [0, 0.625, -2.52]),
      box(5.48, 0.14, 0.46, m, [0, 1.3, -2.52]),
    ]);

    // String-light pergola posts, connecting cords & fairy bulbs
    s.part('pergola-posts', 'Lantern Posts', 'Lighting', '#dcd3c7', (m) => [
      cylinder(0.08, 0.09, 2.65, 10, m, [-2.18, 1.32, -2.18]),
      cylinder(0.08, 0.09, 2.65, 10, m, [-2.18, 1.32, 1.95]),
      cylinder(0.08, 0.09, 2.65, 10, m, [1.95, 1.32, -2.18]),
      // Overhead string cables connecting the 3 posts
      cylinder(0.02, 0.02, 4.13, 8, m, [-2.18, 2.52, -0.115], [Math.PI / 2, 0, 0]),
      cylinder(0.02, 0.02, 4.13, 8, m, [-0.115, 2.52, -2.18], [0, 0, Math.PI / 2]),
    ]);
    const strandBulbs: [number, number, number][] = [
      // Left strand (4 evenly spaced lanterns between z = -2.18 and +1.95)
      [-2.18, 2.34, -1.35],
      [-2.18, 2.24, -0.53],
      [-2.18, 2.24, 0.3],
      [-2.18, 2.34, 1.12],
      // Back strand (4 evenly spaced lanterns between x = -2.18 and +1.95)
      [-1.35, 2.34, -2.18],
      [-0.53, 2.24, -2.18],
      [0.3, 2.24, -2.18],
      [1.12, 2.34, -2.18],
    ];
    s.part('string-lights', 'String Lanterns', 'Lighting', '#f4ead8', (m) =>
      strandBulbs.flatMap(([bx, by, bz]) => {
        const dropLen = 2.52 - by;
        const cord = cylinder(0.012, 0.012, dropLen, 6, m, [bx, by + dropLen / 2, bz]);
        const globe = sphere(0.115, m, [bx, by, bz]);
        globe.castShadow = false;
        globe.receiveShadow = false;
        return [cord, globe];
      }), { roughness: 0.45, opacity: 0.32 });
    for (const pos of strandBulbs) {
      s.bulb(pos, 0.09);
    }

    // Brass Telescope on tripod
    s.part('tripod', 'Telescope Tripod', 'Props', '#ded5c8', (m) => [
      cylinder(0.04, 0.04, 1.45, 8, m, [0.95, 0.68, -0.92], [0.22, 0, 0.2]),
      cylinder(0.04, 0.04, 1.45, 8, m, [1.38, 0.68, -0.92], [0.22, 0, -0.2]),
      cylinder(0.04, 0.04, 1.45, 8, m, [1.16, 0.68, -1.3], [-0.25, 0, 0]),
      cylinder(0.12, 0.12, 0.18, 12, m, [1.16, 1.36, -1.05]),
    ], { metalness: 0.25 });
    s.part('telescope', 'Brass Telescope', 'Props', '#ede3d2', (m) => [
      cylinder(0.16, 0.11, 1.32, 18, m, [1.16, 1.62, -1.05], [0.45, 0, -0.58]),
      cylinder(0.19, 0.17, 0.22, 18, m, [1.56, 1.94, -1.34], [0.45, 0, -0.58]),
    ], { metalness: 0.45, roughness: 0.35 });

    // Outdoor woven rug
    s.part('deck-rug', 'Terrace Rug', 'Decor', '#ebe2d6', (m) => [
      box(2.7, 0.05, 2.35, m, [-0.55, 0.025, 0.55]),
    ], { roughness: 0.95 });

    // Low pallet day-bed / lounge sofa + cushions
    s.part('lounge-base', 'Pallet Daybed', 'Furniture', '#dfd4c6', (m) => [
      box(2.2, 0.28, 1.15, m, [-0.75, 0.14, -1.35]),
      box(2.2, 0.72, 0.22, m, [-0.75, 0.62, -1.86]),
    ]);
    s.part('lounge-mattress', 'Lounge Mattress', 'Furniture', '#f1eae0', (m) => [
      box(2.08, 0.22, 0.96, m, [-0.75, 0.38, -1.28]),
    ], { roughness: 0.92 });
    s.part('cushions', 'Starry Cushions', 'Decor', '#eae0d4', (m) => [
      box(0.56, 0.46, 0.22, m, [-1.35, 0.68, -1.62], [-0.15, 0.1, 0]),
      box(0.56, 0.46, 0.22, m, [-0.72, 0.68, -1.64], [-0.12, 0, 0]),
      box(0.56, 0.46, 0.22, m, [-0.1, 0.68, -1.62], [-0.15, -0.1, 0]),
    ], { roughness: 0.95 });

    // Floor poufs
    s.part('pouf-left', 'Knit Pouf', 'Furniture', '#ede4d8', (m) => [
      cylinder(0.46, 0.48, 0.34, 20, m, [-1.35, 0.17, 1.15]),
    ], { roughness: 0.94 });
    s.part('pouf-right', 'Second Pouf', 'Furniture', '#e6ddd0', (m) => [
      cylinder(0.42, 0.44, 0.32, 20, m, [0.55, 0.16, 1.35]),
    ], { roughness: 0.94 });

    // Low star-chart coffee table + lantern + thermos + mugs
    s.part('chart-table', 'Low Deck Table', 'Furniture', '#e1d7c8', (m) => [
      box(1.32, 0.09, 0.86, m, [-0.35, 0.42, 0.35]),
      box(0.08, 0.4, 0.08, m, [-0.94, 0.2, -0.02]),
      box(0.08, 0.4, 0.08, m, [0.24, 0.2, -0.02]),
      box(0.08, 0.4, 0.08, m, [-0.94, 0.2, 0.72]),
      box(0.08, 0.4, 0.08, m, [0.24, 0.2, 0.72]),
    ]);
    s.part('star-chart', 'Constellation Map', 'Props', '#e8e5e0', (m) => [
      box(0.62, 0.03, 0.44, m, [-0.52, 0.48, 0.36], [0, 0.12, 0]),
    ]);
    s.part('thermos', 'Hot Cocoa Thermos', 'Props', '#e3dcd2', (m) => [
      cylinder(0.11, 0.11, 0.42, 14, m, [0.06, 0.67, 0.18]),
      cylinder(0.115, 0.115, 0.1, 14, m, [0.06, 0.9, 0.18]),
    ], { roughness: 0.4 });
    s.part('deck-lantern', 'Table Lantern', 'Lighting', '#f2e8d8', (m) => [
      cylinder(0.14, 0.15, 0.28, 8, m, [0.05, 0.6, 0.56]),
      cone(0.17, 0.1, 8, m, [0.05, 0.79, 0.56]),
    ]);

    // Planter boxes along parapet
    s.part('planter-box', 'Cedar Planter Box', 'Plants', '#ded3c5', (m) => [
      box(0.56, 0.52, 1.85, m, [-1.98, 0.26, 0.15]),
    ]);
    s.part('rooftop-shrubs', 'Lavender & Herbs', 'Plants', '#dde5db', (m) => [
      sphere(0.32, m, [-1.98, 0.72, -0.45]),
      sphere(0.36, m, [-1.98, 0.78, 0.15]),
      sphere(0.3, m, [-1.98, 0.72, 0.75]),
    ]);

    // Potted olive tree on right side
    const olive = makePlantParts(1.75, 0, 0.85, 1.05);
    s.part('olive-pot', 'Olive Planter', 'Plants', '#e3d9cc', olive.pot);
    s.part('olive-leaves', 'Olive Tree', 'Plants', '#dce4da', olive.leaves);

    // Moon wall plaque
    s.part('moon-decor', 'Crescent Plaque', 'Decor', '#f2eadc', (m) => [
      torus(0.3, 0.08, m, [-1.45, 1.65, -2.32]),
    ]);
  },
});

/** 5. Cottage Kitchen */
const cottageKitchen = defineScene({
  id: 'cottage-kitchen',
  name: 'Cottage Kitchen',
  subtitle: 'Butcher-block island, copper pots & pie',
  description: 'A warm country kitchen with checkered floor, vintage range, hanging copper pans, fresh pie on the island, and bar stools.',
  previewGradient: ['#f2dec6', '#dbe6d5'],
  accentLightPosition: [0.35, 2.55, 0.45],
  defaultLighting: {
    ambientColor: '#fff4e2',
    ambientIntensity: 0.74,
    sunColor: '#ffecc8',
    sunIntensity: 1.38,
    sunAzimuth: 44,
    sunElevation: 56,
    accentColor: '#ffca7a',
    accentIntensity: 1.85,
    accentEnabled: true,
    backdropColor: '#141522',
  },
  populate(s) {
    const kitchenWin = { center: 0.25, width: 1.48, yCenter: 2.08, height: 1.22 };
    addCutawayWalls(s, {
      floorLabel: 'Tile Floor',
      leftLabel: 'Left Wall',
      backLabel: 'Backsplash Wall',
      wallHeight: 3.65,
      leftWindow: kitchenWin,
    });

    // Checkered accent tiles
    s.part('checker-tiles', 'Accent Floor Tiles', 'Room', '#ebe3d8', (m) => [
      box(0.85, 0.03, 0.85, m, [-1.2, 0.015, -1.2]),
      box(0.85, 0.03, 0.85, m, [0.5, 0.015, -1.2]),
      box(0.85, 0.03, 0.85, m, [-0.35, 0.015, -0.35]),
      box(0.85, 0.03, 0.85, m, [1.35, 0.015, -0.35]),
      box(0.85, 0.03, 0.85, m, [-1.2, 0.015, 0.5]),
      box(0.85, 0.03, 0.85, m, [0.5, 0.015, 0.5]),
      box(0.85, 0.03, 0.85, m, [-0.35, 0.015, 1.35]),
      box(0.85, 0.03, 0.85, m, [1.35, 0.015, 1.35]),
    ]);

    // Back counter cabinets + countertop
    s.part('back-cabinets', 'Lower Cabinets', 'Furniture', '#e4dcd0', (m) => [
      box(4.4, 0.92, 0.92, m, [0.1, 0.46, -1.9]),
      box(0.92, 0.92, 3.2, m, [-1.9, 0.46, 0.15]),
    ]);
    s.part('countertop', 'Stone Countertop', 'Furniture', '#f0eae1', (m) => [
      box(4.5, 0.1, 1.0, m, [0.1, 0.97, -1.88]),
      box(1.0, 0.1, 3.3, m, [-1.88, 0.97, 0.15]),
    ], { roughness: 0.45 });

    // Vintage stove & oven door
    s.part('stove', 'Vintage Stove', 'Furniture', '#ebe4da', (m) => [
      box(1.08, 1.02, 0.98, m, [0.05, 0.51, -1.86]),
      box(0.86, 0.52, 0.08, m, [0.05, 0.42, -1.35]),
      cylinder(0.16, 0.16, 0.04, 14, m, [-0.22, 1.04, -1.68]),
      cylinder(0.16, 0.16, 0.04, 14, m, [0.32, 1.04, -1.68]),
      cylinder(0.14, 0.14, 0.04, 14, m, [-0.22, 1.04, -2.04]),
      cylinder(0.14, 0.14, 0.04, 14, m, [0.32, 1.04, -2.04]),
    ]);
    s.part('range-hood', 'Range Hood', 'Room', '#e5ddd2', (m) => [
      box(1.16, 0.42, 0.72, m, [0.05, 2.35, -2.02]),
      box(0.56, 1.05, 0.48, m, [0.05, 3.05, -2.14]),
    ]);
    s.part('kettle', 'Tea Kettle', 'Props', '#ede5da', (m) => [
      sphere(0.18, m, [-0.22, 1.2, -1.68], [1.05, 0.85, 1.05]),
      torus(0.14, 0.025, m, [-0.22, 1.35, -1.68]),
    ], { metalness: 0.35, roughness: 0.3 });

    // Retro fridge in right corner
    s.part('fridge', 'Retro Fridge', 'Furniture', '#eae4dc', (m) => [
      box(0.96, 2.15, 0.92, m, [1.82, 1.08, -1.86]),
      box(0.06, 0.44, 0.06, m, [1.46, 1.48, -1.36]),
      box(0.06, 0.32, 0.06, m, [1.46, 0.78, -1.36]),
    ], { roughness: 0.38 });

    // Upper open shelves + ceramic plates & spice jars
    s.part('wall-shelves', 'Open Shelves', 'Furniture', '#dfd5c6', (m) => [
      box(1.35, 0.08, 0.38, m, [-1.35, 1.88, -2.2]),
      box(1.35, 0.08, 0.38, m, [-1.35, 2.48, -2.2]),
    ]);
    s.part('dishware', 'Stacked Plates', 'Props', '#f4efe7', (m) => [
      cylinder(0.18, 0.16, 0.06, 16, m, [-1.62, 1.96, -2.18]),
      cylinder(0.18, 0.16, 0.06, 16, m, [-1.62, 2.03, -2.18]),
      cylinder(0.18, 0.16, 0.06, 16, m, [-1.62, 2.1, -2.18]),
      cylinder(0.12, 0.12, 0.24, 14, m, [-1.18, 2.04, -2.18]),
      cylinder(0.12, 0.12, 0.24, 14, m, [-0.88, 2.04, -2.18]),
    ], { roughness: 0.4 });
    s.part('spice-jars', 'Spice Jars', 'Props', '#e8dfd3', (m) => [
      cylinder(0.08, 0.08, 0.18, 12, m, [-1.68, 2.61, -2.18]),
      cylinder(0.08, 0.08, 0.18, 12, m, [-1.46, 2.61, -2.18]),
      cylinder(0.08, 0.08, 0.18, 12, m, [-1.24, 2.61, -2.18]),
      cylinder(0.08, 0.08, 0.18, 12, m, [-1.02, 2.61, -2.18]),
    ]);

    // Left kitchen window (real cut-through opening + hollow frame + translucent glass)
    s.part('kitchen-window', 'Kitchen Window', 'Room', '#e1d7c9', (m) => makeWindowFrame('left', kitchenWin, m));
    s.part('window-pane', 'Window Glass', 'Room', '#dde7ee', (m) => [
      box(0.04, 1.22, 1.48, m, [-2.55, 2.08, 0.25]),
    ], { roughness: 0.22, opacity: 0.26 });

    // Breadbox & herb pot on left counter
    s.part('breadbox', 'Breadbox', 'Props', '#e7dfd4', (m) => [
      box(0.46, 0.34, 0.62, m, [-1.85, 1.18, 1.1]),
    ]);

    // Butcher-block center island
    s.part('island-base', 'Kitchen Island', 'Furniture', '#e2d9cd', (m) => [
      box(1.85, 0.92, 1.05, m, [0.35, 0.46, 0.48]),
    ]);
    s.part('butcher-block', 'Butcher Block Top', 'Furniture', '#e5d8c5', (m) => [
      box(1.98, 0.12, 1.18, m, [0.35, 0.98, 0.48]),
    ]);

    // Fresh baked pie & cutting board on island
    s.part('pie-dish', 'Pie Dish', 'Props', '#f1ebe2', (m) => [
      cylinder(0.28, 0.22, 0.1, 18, m, [0.15, 1.09, 0.46]),
    ], { roughness: 0.4 });
    s.part('pie-crust', 'Lattice Pie', 'Props', '#eadcc6', (m) => [
      cylinder(0.25, 0.25, 0.08, 18, m, [0.15, 1.15, 0.46]),
    ]);
    s.part('fruit-bowl', 'Fruit Bowl', 'Props', '#e7dfd2', (m) => [
      cylinder(0.22, 0.14, 0.14, 16, m, [0.85, 1.11, 0.48]),
      sphere(0.08, m, [0.8, 1.2, 0.46]),
      sphere(0.08, m, [0.92, 1.2, 0.44]),
      sphere(0.08, m, [0.86, 1.22, 0.56]),
    ]);

    // Two wooden bar stools
    s.part('stools', 'Island Stools', 'Furniture', '#dfd4c6', (m) => [
      cylinder(0.26, 0.26, 0.08, 16, m, [-0.1, 0.66, 1.48]),
      cylinder(0.04, 0.04, 0.64, 8, m, [-0.22, 0.32, 1.38]),
      cylinder(0.04, 0.04, 0.64, 8, m, [0.02, 0.32, 1.38]),
      cylinder(0.04, 0.04, 0.64, 8, m, [-0.22, 0.32, 1.58]),
      cylinder(0.04, 0.04, 0.64, 8, m, [0.02, 0.32, 1.58]),
      cylinder(0.26, 0.26, 0.08, 16, m, [0.82, 0.66, 1.48]),
      cylinder(0.04, 0.04, 0.64, 8, m, [0.7, 0.32, 1.38]),
      cylinder(0.04, 0.04, 0.64, 8, m, [0.94, 0.32, 1.38]),
      cylinder(0.04, 0.04, 0.64, 8, m, [0.7, 0.32, 1.58]),
      cylinder(0.04, 0.04, 0.64, 8, m, [0.94, 0.32, 1.58]),
    ]);

    // Hanging pot rack + copper pans + pendant lamp
    s.part('pot-rack', 'Hanging Pot Rack', 'Props', '#dbd2c7', (m) => [
      box(1.5, 0.06, 0.42, m, [0.35, 2.75, 0.45]),
      cylinder(0.02, 0.02, 0.85, 6, m, [-0.25, 3.18, 0.45]),
      cylinder(0.02, 0.02, 0.85, 6, m, [0.95, 3.18, 0.45]),
    ], { metalness: 0.3 });
    s.part('copper-pans', 'Copper Pans', 'Props', '#ead8c5', (m) => [
      cylinder(0.16, 0.16, 0.06, 14, m, [-0.15, 2.42, 0.45], [Math.PI / 2, 0, 0]),
      cylinder(0.14, 0.14, 0.06, 14, m, [0.85, 2.44, 0.45], [Math.PI / 2, 0, 0]),
    ], { metalness: 0.45, roughness: 0.32 });
    s.part('island-lamp', 'Island Pendant', 'Lighting', '#f2e8da', (m) => [
      cone(0.28, 0.24, 18, m, [0.35, 2.66, 0.45]),
    ]);
    s.bulb([0.35, 2.52, 0.45], 0.11);

    // Herb planter on counter
    const herb = makePlantParts(-1.82, 1.0, -0.55, 0.55);
    s.part('herb-pot', 'Herb Pot', 'Plants', '#e3d8ca', herb.pot);
    s.part('herb-leaves', 'Kitchen Basil', 'Plants', '#dde6da', herb.leaves);
  },
});

export const COZY_HOMES_SCENES: SceneDefinition[] = [
  rainyAtticLoft,
  sunlitGreenhouse,
  firesideCabin,
  rooftopStargazing,
  cottageKitchen,
];
