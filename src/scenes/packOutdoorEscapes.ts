import type { SceneDefinition } from '../types';
import { box, cone, cylinder, sphere, torus } from './geometryHelpers';
import { defineScene } from './sceneKit';

/** 11. Starry Campsite */
const starryCampsite = defineScene({
  id: 'starry-campsite',
  name: 'Starry Campsite',
  subtitle: 'Canvas tent, crackling fire & pine woods',
  description: 'A woodland clearing with an A-frame canvas tent, stone campfire ring, roasting kettle, log benches, backpack, and tall pines.',
  previewGradient: ['#c8d8ce', '#f2d8b4'],
  accentLightPosition: [0.35, 0.72, 0.55],
  defaultLighting: {
    ambientColor: '#6d82b0',
    ambientIntensity: 0.52,
    sunColor: '#a8c4ff',
    sunIntensity: 0.85,
    sunAzimuth: 215,
    sunElevation: 44,
    accentColor: '#ff9642',
    accentIntensity: 3.4,
    accentEnabled: true,
    backdropColor: '#0c121e',
  },
  populate(s) {
    // Grassy clearing & dirt path
    s.part('grass', 'Meadow Clearing', 'Terrain', '#dfe5da', (m) => [
      box(5.4, 0.36, 5.4, m, [0, -0.18, 0]),
    ], { roughness: 0.94 });
    s.part('dirt-patch', 'Campfire Clearing', 'Terrain', '#e3d9cc', (m) => [
      cylinder(1.55, 1.55, 0.04, 24, m, [0.35, 0.02, 0.55]),
    ], { roughness: 0.95 });

    // A-frame canvas tent + interior sleeping bag + wooden ridgepole & open entrance flaps
    s.part('tent-body', 'A-Frame Tent', 'Shelter', '#efe5d6', (m) => [
      // Left & right sloped A-frame canvas panels meeting cleanly at ridge y=1.52
      box(0.09, 1.82, 1.96, m, [-1.62, 0.76, -0.85], [0, 0, -0.56]),
      box(0.09, 1.82, 1.96, m, [-0.68, 0.76, -0.85], [0, 0, 0.56]),
      // Back canvas wall
      box(1.75, 1.15, 0.08, m, [-1.15, 0.58, -1.78]),
      box(1.05, 0.55, 0.08, m, [-1.15, 1.18, -1.78]),
    ], { roughness: 0.9 });
    s.part('tent-flap', 'Tent Trim & Flap', 'Shelter', '#e5d8c8', (m) => [
      // Wooden ridgepole & front/back upright poles
      cylinder(0.04, 0.04, 2.12, 8, m, [-1.15, 1.54, -0.85], [Math.PI / 2, 0, 0]),
      cylinder(0.035, 0.035, 1.56, 8, m, [-1.15, 0.78, 0.14]),
      cylinder(0.035, 0.035, 1.56, 8, m, [-1.15, 0.78, -1.82]),
      // Tied-back left & right canvas entrance flaps framing the sleeping bag
      box(0.28, 1.25, 0.08, m, [-1.62, 0.62, 0.12], [0, 0.35, -0.35]),
      box(0.28, 1.25, 0.08, m, [-0.68, 0.62, 0.12], [0, -0.35, 0.35]),
    ], { roughness: 0.92 });
    s.part('sleeping-bag', 'Sleeping Bag', 'Props', '#eae0d6', (m) => [
      box(0.74, 0.16, 1.25, m, [-1.15, 0.1, 0.18]),
      box(0.56, 0.14, 0.28, m, [-1.15, 0.2, -0.25]),
    ], { roughness: 0.95 });

    // Stone campfire ring + firewood logs + crackling flames + tripod kettle
    s.part('fire-stones', 'Campfire Stones', 'Terrain', '#dcdad6', (m) => [
      sphere(0.16, m, [0.35, 0.1, 0.0]),
      sphere(0.16, m, [0.76, 0.1, 0.18]),
      sphere(0.16, m, [0.9, 0.1, 0.58]),
      sphere(0.16, m, [0.72, 0.1, 0.96]),
      sphere(0.16, m, [0.32, 0.1, 1.1]),
      sphere(0.16, m, [-0.08, 0.1, 0.92]),
      sphere(0.16, m, [-0.2, 0.1, 0.52]),
      sphere(0.16, m, [-0.04, 0.1, 0.14]),
    ], { roughness: 0.94 });
    s.part('fire-logs', 'Campfire Logs', 'Props', '#dfd3c4', (m) => [
      cylinder(0.08, 0.08, 0.72, 8, m, [0.35, 0.16, 0.55], [0, 0.4, Math.PI / 2]),
      cylinder(0.08, 0.08, 0.72, 8, m, [0.35, 0.18, 0.55], [0, -0.6, Math.PI / 2]),
    ]);
    s.part('camp-flames', 'Campfire Flames', 'Lighting', '#f7e5c6', (m) => [
      cone(0.24, 0.62, 8, m, [0.35, 0.46, 0.55]),
      cone(0.16, 0.42, 8, m, [0.2, 0.36, 0.48], [0, 0, 0.2]),
      cone(0.16, 0.42, 8, m, [0.5, 0.36, 0.62], [0, 0, -0.2]),
    ]);
    s.bulb([0.35, 0.58, 0.55], 0.13);
    s.part('tripod-kettle', 'Campfire Kettle', 'Props', '#dad7d2', (m) => [
      cylinder(0.025, 0.025, 1.35, 6, m, [0.05, 0.64, 0.25], [0.2, 0, -0.22]),
      cylinder(0.025, 0.025, 1.35, 6, m, [0.65, 0.64, 0.25], [0.2, 0, 0.22]),
      cylinder(0.025, 0.025, 1.35, 6, m, [0.35, 0.64, 0.92], [-0.24, 0, 0]),
      sphere(0.17, m, [0.35, 0.76, 0.55]),
    ], { metalness: 0.35 });

    // Log benches around fire
    s.part('log-benches', 'Log Benches', 'Furniture', '#dfd4c5', (m) => [
      cylinder(0.22, 0.24, 1.45, 12, m, [1.55, 0.22, 0.65], [Math.PI / 2, 0, 0.2]),
      cylinder(0.22, 0.24, 1.35, 12, m, [0.35, 0.22, 1.78], [0, 0, Math.PI / 2]),
    ]);

    // Camp cooler + hiker backpack + glowing camp lantern on stump
    s.part('cooler', 'Camp Cooler', 'Props', '#e6e0d8', (m) => [
      box(0.68, 0.44, 0.46, m, [1.58, 0.22, -0.55], [0, -0.3, 0]),
      box(0.72, 0.09, 0.5, m, [1.58, 0.46, -0.55], [0, -0.3, 0]),
    ]);
    s.part('backpack', 'Hiker Backpack', 'Props', '#e8dfd4', (m) => [
      box(0.46, 0.64, 0.32, m, [-0.15, 0.34, -0.68], [-0.18, 0.35, 0]),
      box(0.36, 0.22, 0.12, m, [-0.1, 0.26, -0.5], [-0.18, 0.35, 0]),
    ]);
    s.part('camp-stump', 'Lantern Stump', 'Terrain', '#dfd4c6', (m) => [
      cylinder(0.24, 0.28, 0.46, 12, m, [-1.45, 0.23, 1.35]),
    ]);
    s.part('camp-lantern', 'Camp Lantern', 'Lighting', '#f2e8d8', (m) => [
      cylinder(0.12, 0.14, 0.28, 10, m, [-1.45, 0.6, 1.35]),
      cone(0.16, 0.1, 10, m, [-1.45, 0.78, 1.35]),
    ]);

    // Tall Pine Trees (trunks + layered needles!)
    s.part('pine-trunks', 'Pine Trunks', 'Plants', '#ddd2c4', (m) => [
      cylinder(0.14, 0.18, 1.3, 10, m, [1.45, 0.65, -1.78]),
      cylinder(0.12, 0.16, 1.1, 10, m, [2.05, 0.55, -1.25]),
      cylinder(0.13, 0.17, 1.2, 10, m, [-2.05, 0.6, -1.95]),
      cylinder(0.11, 0.15, 1.0, 10, m, [0.42, 0.5, -2.05]),
    ]);
    s.part('pines-tall', 'Tall Pine Trees', 'Plants', '#dbe5d8', (m) => [
      cone(0.75, 1.1, 10, m, [1.45, 1.35, -1.78]),
      cone(0.6, 0.95, 10, m, [1.45, 1.98, -1.78]),
      cone(0.42, 0.8, 10, m, [1.45, 2.55, -1.78]),
      cone(0.68, 1.05, 10, m, [-2.05, 1.25, -1.95]),
      cone(0.54, 0.9, 10, m, [-2.05, 1.85, -1.95]),
      cone(0.38, 0.75, 10, m, [-2.05, 2.38, -1.95]),
    ]);
    s.part('pines-small', 'Smaller Pines', 'Plants', '#e1e8de', (m) => [
      cone(0.62, 0.95, 10, m, [2.05, 1.18, -1.25]),
      cone(0.46, 0.8, 10, m, [2.05, 1.72, -1.25]),
      cone(0.58, 0.9, 10, m, [0.42, 1.12, -2.05]),
      cone(0.42, 0.75, 10, m, [0.42, 1.65, -2.05]),
    ]);

    // Trail signpost + boulders + mushrooms
    s.part('signpost', 'Trail Signpost', 'Props', '#e2d7c8', (m) => [
      cylinder(0.06, 0.07, 1.35, 8, m, [-2.02, 0.68, 0.68]),
      box(0.65, 0.18, 0.06, m, [-1.85, 1.15, 0.68], [0, 0.25, 0]),
      box(0.58, 0.18, 0.06, m, [-2.12, 0.9, 0.68], [0, -0.35, 0]),
    ]);
    s.part('boulders', 'Forest Boulders', 'Terrain', '#dfddd8', (m) => [
      sphere(0.42, m, [-2.05, 0.2, 1.78], [1.2, 0.75, 1.0]),
      sphere(0.3, m, [1.85, 0.16, 1.85], [1.1, 0.7, 1.2]),
    ], { roughness: 0.94 });
  },
});

/** 12. Lakeside Pier */
const lakesidePier = defineScene({
  id: 'lakeside-pier',
  name: 'Lakeside Pier',
  subtitle: 'Wooden dock, rowboat & lantern post',
  description: 'A peaceful wooden pier over calm lake water with a moored rowboat, oars, fishing tackle, picnic basket, reeds, and dock lantern.',
  previewGradient: ['#c8dce8', '#eddcc4'],
  accentLightPosition: [-0.85, 2.15, -0.65],
  defaultLighting: {
    ambientColor: '#dcecf8',
    ambientIntensity: 0.72,
    sunColor: '#ffe9c4',
    sunIntensity: 1.35,
    sunAzimuth: 52,
    sunElevation: 48,
    accentColor: '#ffcb74',
    accentIntensity: 2.3,
    accentEnabled: true,
    backdropColor: '#0e1624',
  },
  populate(s) {
    // Calm lake water base + grassy shore corner
    s.part('lake-water', 'Calm Lake Water', 'Water', '#d8e5ee', (m) => [
      box(5.4, 0.34, 5.4, m, [0, -0.17, 0]),
    ], { roughness: 0.22, metalness: 0.12 });
    s.part('shore-bank', 'Grassy Bank', 'Terrain', '#dfe6da', (m) => [
      box(5.4, 0.52, 1.55, m, [0, 0.16, -1.92]),
    ], { roughness: 0.92 });

    // Wooden pier pilings & planks
    s.part('pier-pilings', 'Pier Pilings', 'Structure', '#dcd2c4', (m) => [
      cylinder(0.14, 0.15, 1.15, 10, m, [-1.05, 0.28, -0.9]),
      cylinder(0.14, 0.15, 1.15, 10, m, [0.45, 0.28, -0.9]),
      cylinder(0.14, 0.15, 1.15, 10, m, [-1.05, 0.28, 0.45]),
      cylinder(0.14, 0.15, 1.15, 10, m, [0.45, 0.28, 0.45]),
      cylinder(0.14, 0.15, 1.15, 10, m, [-1.05, 0.28, 1.85]),
      cylinder(0.14, 0.15, 1.15, 10, m, [0.45, 0.28, 1.85]),
    ]);
    s.part('pier-planks', 'Pier Deck Planks', 'Structure', '#e4d9ca', (m) => [
      box(1.85, 0.12, 3.35, m, [-0.3, 0.58, 0.38]),
    ]);

    // Moored Wooden Rowboat + seats + oars
    s.part('boat-hull', 'Rowboat Hull', 'Props', '#eae0d2', (m) => [
      box(1.15, 0.38, 2.25, m, [1.55, 0.18, 0.72], [0, 0.16, 0]),
      cone(0.62, 0.72, 4, m, [1.72, 0.22, 2.02], [Math.PI / 2, 0.16, Math.PI / 4]),
    ]);
    s.part('boat-seats', 'Rowboat Seats', 'Props', '#dfd4c5', (m) => [
      box(1.02, 0.08, 0.28, m, [1.52, 0.34, 0.35], [0, 0.16, 0]),
      box(1.02, 0.08, 0.28, m, [1.6, 0.34, 1.05], [0, 0.16, 0]),
    ]);
    s.part('oars', 'Wooden Oars', 'Props', '#e2d7c8', (m) => [
      cylinder(0.03, 0.03, 1.65, 8, m, [1.25, 0.42, 0.75], [Math.PI / 2, 0.12, 0.18]),
      cylinder(0.03, 0.03, 1.65, 8, m, [1.82, 0.42, 0.75], [Math.PI / 2, -0.1, 0.14]),
    ]);

    // Dockside wooden lantern post + glowing lantern
    s.part('lantern-post', 'Dock Lantern Post', 'Lighting', '#ded3c4', (m) => [
      box(0.14, 2.1, 0.14, m, [-1.05, 1.58, -0.65]),
      box(0.56, 0.1, 0.1, m, [-0.82, 2.48, -0.65]),
    ]);
    s.part('dock-lantern', 'Hanging Lantern', 'Lighting', '#f3e9d8', (m) => [
      cylinder(0.15, 0.12, 0.28, 8, m, [-0.62, 2.22, -0.65]),
      cone(0.18, 0.12, 8, m, [-0.62, 2.42, -0.65]),
    ]);
    s.bulb([-0.62, 2.22, -0.65], 0.1);

    // Lifebuoy ring on post + fishing rod + tackle box
    s.part('lifebuoy', 'Lifebuoy Ring', 'Props', '#f0e2dc', (m) => [
      torus(0.28, 0.09, m, [-0.95, 1.25, -0.65], [0, Math.PI / 2, 0]),
    ]);
    s.part('tackle-box', 'Tackle Box', 'Props', '#e5dcd2', (m) => [
      box(0.54, 0.3, 0.34, m, [0.18, 0.79, 1.48], [0, -0.25, 0]),
    ]);
    s.part('fishing-rod', 'Fishing Rod', 'Props', '#dfd6ca', (m) => [
      cylinder(0.02, 0.03, 1.95, 8, m, [0.35, 1.15, 1.75], [0.85, 0.15, -0.2]),
    ]);

    // Picnic blanket + wicker picnic basket + cushions on dock
    s.part('picnic-blanket', 'Picnic Blanket', 'Decor', '#efe5d8', (m) => [
      box(1.18, 0.04, 1.25, m, [-0.45, 0.66, 0.55]),
    ], { roughness: 0.95 });
    s.part('picnic-basket', 'Picnic Basket', 'Props', '#e4d8c6', (m) => [
      box(0.56, 0.34, 0.42, m, [-0.62, 0.85, 0.25], [0, 0.18, 0]),
      torus(0.2, 0.03, m, [-0.62, 1.04, 0.25]),
    ]);

    // Wooden bench on shore + weeping willow / lakeside tree
    s.part('shore-bench', 'Lakeside Bench', 'Furniture', '#dfd4c6', (m) => [
      box(1.45, 0.1, 0.46, m, [1.25, 0.82, -1.78]),
      box(1.45, 0.42, 0.08, m, [1.25, 1.08, -1.98]),
      box(0.1, 0.4, 0.42, m, [0.62, 0.62, -1.78]),
      box(0.1, 0.4, 0.42, m, [1.88, 0.62, -1.78]),
    ]);
    s.part('shore-trunk', 'Willow Trunk', 'Plants', '#dcd1c2', (m) => [
      cylinder(0.16, 0.22, 1.35, 12, m, [-1.85, 1.05, -1.85]),
    ]);
    s.part('shore-canopy', 'Willow Canopy', 'Plants', '#dce6da', (m) => [
      sphere(0.85, m, [-1.85, 2.15, -1.85], [1.15, 0.9, 1.15]),
      sphere(0.62, m, [-1.32, 1.95, -1.55]),
      sphere(0.58, m, [-2.25, 1.9, -1.55]),
    ]);

    // Reeds, cattails & lily pads in the water
    s.part('lily-pads', 'Lily Pads', 'Plants', '#dce6da', (m) => [
      cylinder(0.28, 0.28, 0.03, 18, m, [-1.85, 0.03, 0.85]),
      cylinder(0.22, 0.22, 0.03, 18, m, [-1.52, 0.03, 1.38]),
      cylinder(0.25, 0.25, 0.03, 18, m, [-2.05, 0.03, 1.62]),
      cylinder(0.22, 0.22, 0.03, 18, m, [1.95, 0.03, -0.78]),
    ]);
    s.part('lotus-blooms', 'Water Lilies', 'Plants', '#f4e4e8', (m) => [
      sphere(0.1, m, [-1.85, 0.09, 0.85], [1.2, 0.7, 1.2]),
      sphere(0.09, m, [-2.05, 0.09, 1.62], [1.2, 0.7, 1.2]),
    ]);
    s.part('reeds', 'Lake Reeds', 'Plants', '#dde4d8', (m) => [
      cylinder(0.03, 0.04, 1.15, 6, m, [-2.12, 0.55, -0.45], [0.1, 0, -0.08]),
      cylinder(0.03, 0.04, 1.35, 6, m, [-1.92, 0.65, -0.62], [-0.08, 0, 0.1]),
      cylinder(0.03, 0.04, 1.05, 6, m, [-2.22, 0.5, -0.75], [0.05, 0, 0.12]),
      cylinder(0.03, 0.04, 1.2, 6, m, [2.15, 0.58, -1.1], [-0.1, 0, -0.08]),
    ]);
  },
});

/** 13. Mountain Onsen Bath */
const mountainOnsen = defineScene({
  id: 'mountain-onsen',
  name: 'Mountain Onsen',
  subtitle: 'Hot-spring pool, bamboo fence & maple',
  description: 'A serene outdoor hot spring with natural boulders, steaming water, bamboo privacy fence, hinoki bucket, stone lantern, and maple tree.',
  previewGradient: ['#cce2e4', '#edd6c8'],
  accentLightPosition: [1.75, 1.35, -1.55],
  defaultLighting: {
    ambientColor: '#dce8f0',
    ambientIntensity: 0.7,
    sunColor: '#ffe7c6',
    sunIntensity: 1.3,
    sunAzimuth: 44,
    sunElevation: 52,
    accentColor: '#ffbe68',
    accentIntensity: 2.3,
    accentEnabled: true,
    backdropColor: '#101620',
  },
  populate(s) {
    // Stone & gravel terrace base
    s.part('ground', 'Zen Gravel Base', 'Terrain', '#e3dfd8', (m) => [
      box(5.4, 0.36, 5.4, m, [0, -0.18, 0]),
    ], { roughness: 0.94 });

    // Hot spring steaming water pool
    s.part('onsen-water', 'Hot Spring Water', 'Water', '#d8e8ec', (m) => [
      cylinder(1.85, 1.85, 0.18, 28, m, [0.25, 0.09, 0.25]),
    ], { roughness: 0.18, metalness: 0.1 });

    // Natural boulder rim around the hot spring
    s.part('pool-rocks', 'Hot Spring Boulders', 'Terrain', '#dedbd5', (m) => [
      sphere(0.55, m, [-1.35, 0.28, -0.55], [1.2, 0.75, 1.1]),
      sphere(0.62, m, [-0.55, 0.32, -1.38], [1.3, 0.8, 1.0]),
      sphere(0.58, m, [0.65, 0.3, -1.48], [1.25, 0.8, 1.1]),
      sphere(0.52, m, [1.65, 0.26, -0.82], [1.1, 0.75, 1.2]),
      sphere(0.48, m, [1.95, 0.22, 0.38], [1.1, 0.7, 1.2]),
      sphere(0.54, m, [1.45, 0.26, 1.52], [1.2, 0.72, 1.0]),
      sphere(0.45, m, [0.25, 0.2, 1.98], [1.3, 0.65, 0.9]),
      sphere(0.5, m, [-0.95, 0.24, 1.62], [1.2, 0.7, 1.0]),
    ], { roughness: 0.94 });

    // Bamboo privacy fence along back & left
    s.part('bamboo-fence', 'Bamboo Fence', 'Structure', '#e2dfd0', (m) => [
      box(0.16, 2.35, 5.2, m, [-2.48, 1.18, 0]),
      box(5.2, 2.35, 0.16, m, [0, 1.18, -2.48]),
    ]);
    s.part('fence-rails', 'Bamboo Crossbars', 'Structure', '#d9d4c2', (m) => [
      cylinder(0.06, 0.06, 5.2, 8, m, [-2.36, 0.75, 0], [Math.PI / 2, 0, 0]),
      cylinder(0.06, 0.06, 5.2, 8, m, [-2.36, 1.85, 0], [Math.PI / 2, 0, 0]),
      cylinder(0.06, 0.06, 5.2, 8, m, [0, 0.75, -2.36], [0, 0, Math.PI / 2]),
      cylinder(0.06, 0.06, 5.2, 8, m, [0, 1.85, -2.36], [0, 0, Math.PI / 2]),
    ]);

    // Bamboo water spout (shishi-odoshi) pouring into pool
    s.part('water-spout', 'Bamboo Spout', 'Props', '#dfe3d4', (m) => [
      cylinder(0.08, 0.09, 0.95, 10, m, [-0.45, 0.75, -1.35], [1.18, 0, 0]),
      cylinder(0.06, 0.07, 0.82, 8, m, [-0.45, 0.42, -1.68]),
    ]);

    // Wooden hinoki changing deck + bench + folded towels
    s.part('hinoki-deck', 'Hinoki Wood Deck', 'Structure', '#e6dbc9', (m) => [
      box(1.55, 0.16, 2.65, m, [-1.58, 0.08, 0.75]),
    ]);
    s.part('onsen-bench', 'Bath Bench', 'Furniture', '#e2d7c5', (m) => [
      box(0.58, 0.08, 1.35, m, [-1.92, 0.46, 0.55]),
      box(0.5, 0.38, 0.08, m, [-1.92, 0.25, 0.02]),
      box(0.5, 0.38, 0.08, m, [-1.92, 0.25, 1.08]),
    ]);
    s.part('towels', 'Folded Bath Towels', 'Decor', '#f4efe7', (m) => [
      box(0.36, 0.1, 0.46, m, [-1.92, 0.56, 0.32]),
      box(0.34, 0.1, 0.44, m, [-1.92, 0.66, 0.32]),
    ], { roughness: 0.95 });

    // Hinoki wooden bucket & ladle + floating wooden tray with sake
    s.part('hinoki-bucket', 'Hinoki Bucket', 'Props', '#eadcc8', (m) => [
      cylinder(0.22, 0.18, 0.24, 16, m, [-1.32, 0.28, 1.35]),
      cylinder(0.025, 0.025, 0.45, 8, m, [-1.25, 0.42, 1.35], [0, 0, -0.55]),
    ]);
    s.part('floating-tray', 'Floating Sake Tray', 'Props', '#e4d8c6', (m) => [
      box(0.56, 0.05, 0.42, m, [0.35, 0.2, 0.45], [0, 0.25, 0]),
    ]);
    s.part('sake-set', 'Sake Flask & Cups', 'Props', '#f2ece3', (m) => [
      cylinder(0.05, 0.09, 0.24, 12, m, [0.28, 0.34, 0.42]),
      cylinder(0.05, 0.04, 0.08, 12, m, [0.46, 0.26, 0.5]),
      cylinder(0.05, 0.04, 0.08, 12, m, [0.44, 0.26, 0.36]),
    ], { roughness: 0.38 });

    // Traditional Stone Lantern (Toro) in back right
    s.part('stone-lantern', 'Stone Lantern', 'Lighting', '#e2dfd9', (m) => [
      cylinder(0.28, 0.34, 0.16, 6, m, [1.75, 0.08, -1.55]),
      cylinder(0.14, 0.16, 0.72, 6, m, [1.75, 0.52, -1.55]),
      box(0.42, 0.1, 0.42, m, [1.75, 0.92, -1.55]),
      box(0.32, 0.34, 0.32, m, [1.75, 1.14, -1.55]),
      cone(0.44, 0.26, 6, m, [1.75, 1.44, -1.55]),
    ]);
    s.bulb([1.75, 1.16, -1.55], 0.11);

    // Japanese Autumn Maple Tree in back-left corner
    s.part('maple-trunk', 'Maple Trunk', 'Plants', '#dcd1c3', (m) => [
      cylinder(0.16, 0.24, 1.55, 10, m, [-1.72, 0.78, -1.68], [0.12, 0, -0.14]),
    ]);
    s.part('maple-foliage', 'Maple Canopy', 'Plants', '#f0ded8', (m) => [
      sphere(0.78, m, [-1.45, 2.08, -1.48], [1.25, 0.78, 1.15]),
      sphere(0.62, m, [-0.82, 1.92, -1.25], [1.15, 0.7, 1.1]),
      sphere(0.6, m, [-1.92, 1.88, -1.85], [1.1, 0.75, 1.1]),
    ]);

    // Bamboo stalks + steam puffs
    s.part('bamboo-stalks', 'Tall Bamboo', 'Plants', '#dce6d8', (m) => [
      cylinder(0.06, 0.07, 2.85, 8, m, [2.15, 1.42, -2.02]),
      cylinder(0.055, 0.065, 2.55, 8, m, [2.28, 1.28, -1.72]),
      cylinder(0.06, 0.07, 2.95, 8, m, [1.92, 1.48, -2.18]),
    ]);
    s.part('steam-clouds', 'Onsen Steam', 'Decor', '#f4f6f8', (m) => [
      sphere(0.22, m, [-0.15, 0.65, -0.15], [1.2, 0.85, 1.2]),
      sphere(0.18, m, [0.55, 0.88, -0.25], [1.1, 0.9, 1.1]),
      sphere(0.16, m, [0.15, 1.12, 0.25], [1.1, 0.85, 1.1]),
    ], { roughness: 0.95 });
  },
});

/** 14. Treehouse Hideout */
const treehouseHideout = defineScene({
  id: 'treehouse-hideout',
  name: 'Treehouse Hideout',
  subtitle: 'Tree deck, hammock, rope ladder & lookout',
  description: 'A cozy wooden treehouse wrapped around a giant oak with railings, hammock, treasure chest, telescope, and hanging lantern.',
  previewGradient: ['#d4e4cc', '#ebd6b8'],
  accentLightPosition: [0.85, 2.45, 0.95],
  defaultLighting: {
    ambientColor: '#eef5df',
    ambientIntensity: 0.74,
    sunColor: '#ffefc6',
    sunIntensity: 1.4,
    sunAzimuth: 46,
    sunElevation: 56,
    accentColor: '#ffca6e',
    accentIntensity: 2.1,
    accentEnabled: true,
    backdropColor: '#101816',
  },
  populate(s) {
    // Forest floor + giant central tree trunk
    s.part('forest-floor', 'Forest Meadow', 'Terrain', '#dfe6da', (m) => [
      box(5.4, 0.36, 5.4, m, [0, -0.18, 0]),
    ], { roughness: 0.94 });
    s.part('tree-trunk', 'Giant Oak Trunk', 'Plants', '#dcd1c2', (m) => [
      cylinder(0.68, 0.92, 3.65, 14, m, [-1.35, 1.82, -1.35]),
      cylinder(0.32, 0.42, 1.55, 10, m, [-0.55, 2.55, -1.35], [0, 0, -1.05]),
      cylinder(0.3, 0.4, 1.55, 10, m, [-1.35, 2.55, -0.55], [1.05, 0, 0]),
    ]);
    s.part('tree-canopy', 'Oak Leaf Canopy', 'Plants', '#dce6d8', (m) => [
      sphere(1.25, m, [-1.45, 3.55, -1.45], [1.2, 0.78, 1.2]),
      sphere(0.88, m, [-0.35, 3.25, -1.55], [1.1, 0.75, 1.1]),
      sphere(0.88, m, [-1.55, 3.25, -0.35], [1.1, 0.75, 1.1]),
    ]);

    // Elevated treehouse wooden platform + support stilts
    s.part('platform', 'Treehouse Deck', 'Structure', '#e4d9c8', (m) => [
      box(3.55, 0.22, 3.55, m, [0.35, 1.25, 0.35]),
      cylinder(0.14, 0.16, 1.25, 10, m, [1.88, 0.62, 1.88]),
      cylinder(0.14, 0.16, 1.25, 10, m, [1.88, 0.62, -1.18]),
      cylinder(0.14, 0.16, 1.25, 10, m, [-1.18, 0.62, 1.88]),
    ]);

    // Cozy treehouse cabin walls + generously overhanging pitched roof on back-right half
    s.part('cabin-walls', 'Hideout Walls', 'Structure', '#e8dfd2', (m) => [
      box(1.92, 1.44, 0.16, m, [0.96, 2.04, -1.25]),
      box(0.16, 1.44, 1.92, m, [1.92, 2.04, -0.32]),
    ]);
    s.part('cabin-roof', 'Shingled Roof', 'Structure', '#dfd4c6', (m) => [
      // Gentle single-axis shed pitch sloping forward (+Z) with generous overhang over both walls
      box(2.58, 0.15, 2.56, m, [1.02, 2.98, -0.25], [0.11, 0, 0]),
    ]);

    // Wooden safety railings around open lookout deck
    s.part('railings', 'Deck Railings', 'Structure', '#dfd4c5', (m) => [
      box(0.1, 0.72, 0.1, m, [-1.25, 1.72, 1.98]),
      box(0.1, 0.72, 0.1, m, [0.35, 1.72, 1.98]),
      box(0.1, 0.72, 0.1, m, [1.98, 1.72, 1.98]),
      box(3.32, 0.08, 0.1, m, [0.36, 2.06, 1.98]),
      box(3.32, 0.06, 0.08, m, [0.36, 1.68, 1.98]),
    ]);

    // Rope ladder hanging down front side
    s.part('rope-ladder', 'Rope Ladder', 'Props', '#e6dccb', (m) => [
      cylinder(0.03, 0.03, 1.35, 8, m, [-0.55, 0.65, 2.06]),
      cylinder(0.03, 0.03, 1.35, 8, m, [0.05, 0.65, 2.06]),
      box(0.64, 0.06, 0.08, m, [-0.25, 0.28, 2.06]),
      box(0.64, 0.06, 0.08, m, [-0.25, 0.58, 2.06]),
      box(0.64, 0.06, 0.08, m, [-0.25, 0.88, 2.06]),
      box(0.64, 0.06, 0.08, m, [-0.25, 1.15, 2.06]),
    ]);

    // Cozy deck rug + floor cushions + woven hammock
    s.part('deck-rug', 'Hideout Rug', 'Decor', '#efe5d8', (m) => [
      cylinder(0.95, 0.95, 0.04, 24, m, [0.45, 1.38, 0.45]),
    ], { roughness: 0.95 });
    s.part('floor-cushions', 'Cozy Cushions', 'Decor', '#f2e8dc', (m) => [
      cylinder(0.32, 0.34, 0.16, 16, m, [0.15, 1.46, 0.62]),
      cylinder(0.3, 0.32, 0.16, 16, m, [0.78, 1.46, 0.28]),
    ], { roughness: 0.94 });

    // Wooden Treasure Chest + Lookout Telescope
    s.part('treasure-chest', 'Treasure Chest', 'Props', '#dfd3c4', (m) => [
      box(0.76, 0.42, 0.48, m, [1.25, 1.56, -0.78]),
      cylinder(0.24, 0.24, 0.76, 14, m, [1.25, 1.77, -0.78], [0, 0, Math.PI / 2]),
    ]);
    s.part('lookout-scope', 'Lookout Scope', 'Props', '#eae0cf', (m) => [
      cylinder(0.035, 0.04, 0.72, 8, m, [1.65, 1.72, 1.65]),
      cylinder(0.1, 0.07, 0.68, 14, m, [1.65, 2.1, 1.65], [0.45, -0.5, 0]),
    ], { metalness: 0.4 });

    // Cute Birdhouse on trunk + Tire Swing underneath + Lantern
    s.part('birdhouse', 'Oak Birdhouse', 'Decor', '#efe4d6', (m) => [
      box(0.36, 0.38, 0.32, m, [-0.55, 2.15, -0.82]),
      cone(0.3, 0.24, 4, m, [-0.55, 2.46, -0.82], [0, Math.PI / 4, 0]),
    ]);
    s.part('tire-swing', 'Rope Tire Swing', 'Props', '#d8d6d4', (m) => [
      cylinder(0.025, 0.025, 0.85, 6, m, [0.95, 0.85, 0.55]),
      torus(0.28, 0.09, m, [0.95, 0.42, 0.55]),
    ]);
    s.part('deck-lantern', 'Treehouse Lantern', 'Lighting', '#f4ead8', (m) => [
      // Hanging cord attached directly into front roof overhang
      cylinder(0.02, 0.02, 0.44, 6, m, [0.85, 2.7, 0.72]),
      cylinder(0.13, 0.14, 0.26, 8, m, [0.85, 2.38, 0.72]),
      cone(0.17, 0.1, 8, m, [0.85, 2.55, 0.72]),
    ]);
    s.bulb([0.85, 2.36, 0.72], 0.11);

    // Mushrooms & bushes on forest floor
    s.part('bushes', 'Forest Bushes', 'Plants', '#dce5d9', (m) => [
      sphere(0.46, m, [-1.85, 0.24, 1.65], [1.2, 0.8, 1.1]),
      sphere(0.38, m, [1.85, 0.2, -1.85], [1.1, 0.8, 1.2]),
    ]);
    s.part('mushrooms', 'Toadstools', 'Plants', '#f2e2dc', (m) => [
      cylinder(0.05, 0.06, 0.2, 8, m, [-1.35, 0.1, 1.35]),
      cone(0.16, 0.14, 12, m, [-1.35, 0.24, 1.35]),
      cylinder(0.04, 0.05, 0.16, 8, m, [-1.1, 0.08, 1.52]),
      cone(0.12, 0.11, 12, m, [-1.1, 0.2, 1.52]),
    ]);
  },
});

/** 15. Lighthouse Cove */
const lighthouseCove = defineScene({
  id: 'lighthouse-cove',
  name: 'Lighthouse Cove',
  subtitle: 'Striped tower, keeper cottage & sea',
  description: 'A rocky coastal cliff with a striped lighthouse, glowing lantern dome, keeper cottage, stone steps, and gentle ocean waves.',
  previewGradient: ['#c8dce8', '#f0dcd0'],
  accentLightPosition: [-0.85, 3.35, -0.85],
  defaultLighting: {
    ambientColor: '#d4e4f4',
    ambientIntensity: 0.68,
    sunColor: '#ffe4c4',
    sunIntensity: 1.35,
    sunAzimuth: 50,
    sunElevation: 48,
    accentColor: '#ffe07d',
    accentIntensity: 3.0,
    accentEnabled: true,
    backdropColor: '#0c1322',
  },
  populate(s) {
    // Ocean waves base
    s.part('ocean', 'Coastal Sea', 'Water', '#d6e5ee', (m) => [
      box(5.4, 0.34, 5.4, m, [0, -0.17, 0]),
    ], { roughness: 0.22, metalness: 0.12 });
    s.part('sea-foam', 'Wave Foam', 'Water', '#f2f5f7', (m) => [
      box(1.15, 0.04, 0.18, m, [1.55, 0.02, 1.45], [0, -0.35, 0]),
      box(0.95, 0.04, 0.16, m, [0.45, 0.02, 2.05], [0, 0.15, 0]),
      box(0.85, 0.04, 0.15, m, [2.05, 0.02, 0.25], [0, 0.45, 0]),
    ]);

    // Rocky cliff island + grassy top
    s.part('cliff-rock', 'Rocky Cliff', 'Terrain', '#dfdcd6', (m) => [
      cylinder(2.15, 2.45, 0.85, 10, m, [-0.55, 0.42, -0.55]),
    ], { roughness: 0.94 });
    s.part('cliff-grass', 'Cliff Meadow', 'Terrain', '#dfe6da', (m) => [
      cylinder(2.05, 2.12, 0.16, 10, m, [-0.55, 0.9, -0.55]),
    ], { roughness: 0.92 });

    // Striped Lighthouse Tower (alternating colorable bands!)
    s.part('tower-band-a', 'Lighthouse Bands A', 'Structure', '#f4efe7', (m) => [
      cylinder(0.68, 0.78, 0.65, 18, m, [-0.85, 1.3, -0.85]),
      cylinder(0.5, 0.59, 0.65, 18, m, [-0.85, 2.58, -0.85]),
    ]);
    s.part('tower-band-b', 'Lighthouse Bands B', 'Structure', '#eedcd4', (m) => [
      cylinder(0.59, 0.68, 0.65, 18, m, [-0.85, 1.94, -0.85]),
    ]);
    s.part('gallery-deck', 'Balcony Gallery', 'Structure', '#e2ddd6', (m) => [
      cylinder(0.68, 0.58, 0.14, 18, m, [-0.85, 2.96, -0.85]),
      torus(0.62, 0.035, m, [-0.85, 3.16, -0.85], [Math.PI / 2, 0, 0]),
    ]);
    s.part('lantern-glass', 'Lantern Room', 'Lighting', '#f6f0dc', (m) => [
      cylinder(0.42, 0.42, 0.48, 16, m, [-0.85, 3.28, -0.85]),
    ], { roughness: 0.22 });
    s.part('lantern-dome', 'Lighthouse Roof', 'Structure', '#e6d8d2', (m) => [
      cone(0.52, 0.45, 16, m, [-0.85, 3.74, -0.85]),
      sphere(0.08, m, [-0.85, 4.0, -0.85]),
    ]);
    s.bulb([-0.85, 3.28, -0.85], 0.18);

    // Keeper's Cozy Cottage next to the tower
    s.part('cottage-walls', 'Keeper Cottage', 'Structure', '#efe8de', (m) => [
      box(1.38, 0.88, 1.05, m, [0.42, 1.4, -0.95]),
    ]);
    s.part('cottage-roof', 'Cottage Roof', 'Structure', '#e4d5cc', (m) => [
      cone(1.08, 0.62, 4, m, [0.42, 2.15, -0.95], [0, Math.PI / 4, 0]),
    ]);
    s.part('cottage-door', 'Cottage Door & Trim', 'Structure', '#dfd4c6', (m) => [
      box(0.28, 0.52, 0.06, m, [0.42, 1.24, -0.41]),
      box(0.28, 0.28, 0.06, m, [0.85, 1.46, -0.41]),
      box(0.22, 0.45, 0.22, m, [0.78, 2.22, -1.18]),
    ]);

    // Stone winding path & wooden pier landing
    s.part('stone-steps', 'Cliff Steps', 'Terrain', '#e6e1d8', (m) => [
      box(0.56, 0.12, 0.36, m, [0.42, 0.96, 0.15]),
      box(0.56, 0.12, 0.36, m, [0.58, 0.78, 0.55]),
      box(0.56, 0.12, 0.36, m, [0.78, 0.58, 0.92]),
      box(0.56, 0.12, 0.36, m, [0.98, 0.38, 1.28]),
    ]);
    s.part('cove-dock', 'Mini Cove Pier', 'Structure', '#e2d7c7', (m) => [
      box(0.95, 0.12, 1.05, m, [1.35, 0.24, 1.65]),
      cylinder(0.08, 0.08, 0.55, 8, m, [0.95, 0.15, 2.1]),
      cylinder(0.08, 0.08, 0.55, 8, m, [1.75, 0.15, 2.1]),
    ]);

    // Floating red-and-white channel buoy + sailboat
    s.part('buoy', 'Channel Buoy', 'Props', '#f0dfd8', (m) => [
      cylinder(0.22, 0.26, 0.24, 14, m, [-1.65, 0.12, 1.65]),
      cone(0.18, 0.38, 12, m, [-1.65, 0.42, 1.65]),
    ]);
    s.part('sailboat-hull', 'Cove Sailboat', 'Props', '#eae2d6', (m) => [
      box(0.56, 0.24, 1.15, m, [1.85, 0.12, -0.55], [0, -0.45, 0]),
    ]);
    s.part('sailboat-sail', 'Boat Sail', 'Props', '#f5f1ea', (m) => [
      cylinder(0.02, 0.02, 1.05, 8, m, [1.85, 0.68, -0.55]),
      cone(0.32, 0.85, 3, m, [1.85, 0.72, -0.55], [0, -0.45, 0]),
    ]);

    // Coastal pine shrubs on cliff
    s.part('coastal-shrubs', 'Coastal Pines', 'Plants', '#dce5da', (m) => [
      sphere(0.38, m, [-1.82, 1.18, -0.15], [1.1, 0.85, 1.1]),
      sphere(0.32, m, [-1.45, 1.14, 0.35], [1.0, 0.8, 1.0]),
      sphere(0.34, m, [1.05, 1.15, -1.65], [1.1, 0.85, 1.1]),
    ]);
  },
});

export const OUTDOOR_ESCAPES_SCENES: SceneDefinition[] = [
  starryCampsite,
  lakesidePier,
  mountainOnsen,
  treehouseHideout,
  lighthouseCove,
];
