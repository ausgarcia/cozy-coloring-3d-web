import type { SceneDefinition } from '../types';
import {
  arcWall,
  box,
  cone,
  curvedPortholeFrame,
  curvedPortholeGlass,
  cylinder,
  piercedArcWall,
  sphere,
  torus,
} from './geometryHelpers';
import {
  addCutawayWalls,
  defineScene,
  makeDetailedCat,
  makePlantParts,
  makeWindowFrame,
} from './sceneKit';

/** 16. Alchemist Workshop */
const alchemistWorkshop = defineScene({
  id: 'alchemist-workshop',
  name: 'Alchemist Workshop',
  subtitle: 'Bubbling cauldron, potions & crystals',
  description: 'A cozy stone apothecary with a bubbling cauldron, shelves of glass potion flasks, glowing crystal cluster, and spellbook lectern.',
  previewGradient: ['#d6cce8', '#cfe6de'],
  accentLightPosition: [-0.25, 1.15, 0.25],
  defaultLighting: {
    ambientColor: '#a294d4',
    ambientIntensity: 0.56,
    sunColor: '#d8ccff',
    sunIntensity: 0.95,
    sunAzimuth: 38,
    sunElevation: 50,
    accentColor: '#72f0c8',
    accentIntensity: 2.8,
    accentEnabled: true,
    backdropColor: '#100d1d',
  },
  populate(s) {
    const alchWin = { center: 0.35, width: 1.02, yCenter: 2.38, height: 1.56 };
    addCutawayWalls(s, {
      floorLabel: 'Flagstone Floor',
      leftLabel: 'Stone Left Wall',
      backLabel: 'Apothecary Wall',
      wallHeight: 3.7,
      leftWindow: alchWin,
    });

    // Tall open-front apothecary potion shelves on back wall
    s.part('apothecary-shelf', 'Potion Shelves', 'Furniture', '#dcd2c4', (m) => [
      // Back panel
      box(3.4, 2.95, 0.08, m, [-0.1, 1.48, -2.3]),
      // Left, right & center dividers
      box(0.1, 2.95, 0.54, m, [-1.75, 1.48, -2.06]),
      box(0.1, 2.95, 0.54, m, [-0.1, 1.48, -2.06]),
      box(0.1, 2.95, 0.54, m, [1.55, 1.48, -2.06]),
      // Top cap, base & open shelves aligned beneath the potion flasks
      box(3.46, 0.1, 0.58, m, [-0.1, 2.94, -2.06]),
      box(3.4, 0.08, 0.54, m, [-0.1, 2.18, -2.06]),
      box(3.4, 0.08, 0.54, m, [-0.1, 1.43, -2.06]),
      box(3.4, 0.08, 0.54, m, [-0.1, 0.72, -2.06]),
      box(3.46, 0.12, 0.58, m, [-0.1, 0.06, -2.06]),
    ]);

    // Potion flasks across shelves (2 distinct colorable potion groups!)
    s.part('potions-a', 'Elixir Flasks A', 'Props', '#e6dff2', (m) => [
      sphere(0.16, m, [-1.35, 2.38, -1.94]),
      cylinder(0.05, 0.06, 0.16, 10, m, [-1.35, 2.56, -1.94]),
      sphere(0.16, m, [-0.45, 2.38, -1.94]),
      cylinder(0.05, 0.06, 0.16, 10, m, [-0.45, 2.56, -1.94]),
      sphere(0.15, m, [0.45, 1.62, -1.94]),
      cylinder(0.05, 0.06, 0.14, 10, m, [0.45, 1.78, -1.94]),
      sphere(0.15, m, [-0.9, 1.62, -1.94]),
    ], { roughness: 0.22 });
    s.part('potions-b', 'Elixir Flasks B', 'Props', '#dceee8', (m) => [
      cone(0.16, 0.34, 12, m, [-0.9, 2.42, -1.94]),
      cone(0.16, 0.34, 12, m, [0.05, 2.42, -1.94]),
      cone(0.16, 0.34, 12, m, [0.95, 2.42, -1.94]),
      cone(0.15, 0.32, 12, m, [-0.15, 1.64, -1.94]),
      cone(0.15, 0.32, 12, m, [1.0, 1.64, -1.94]),
    ], { roughness: 0.22 });

    // Central Iron Cauldron + bubbling glowing brew + floor rune rug
    s.part('rune-rug', 'Arcane Circle Rug', 'Decor', '#e4dce8', (m) => [
      cylinder(1.45, 1.45, 0.04, 28, m, [-0.25, 0.02, 0.25]),
    ], { roughness: 0.94 });
    s.part('cauldron', 'Iron Cauldron', 'Props', '#d8d6dc', (m) => [
      sphere(0.62, m, [-0.25, 0.62, 0.25], [1.05, 0.9, 1.05]),
      torus(0.46, 0.07, m, [-0.25, 1.02, 0.25], [Math.PI / 2, 0, 0]),
      cylinder(0.06, 0.05, 0.26, 8, m, [-0.62, 0.14, 0.0]),
      cylinder(0.06, 0.05, 0.26, 8, m, [0.12, 0.14, 0.0]),
      cylinder(0.06, 0.05, 0.26, 8, m, [-0.25, 0.14, 0.68]),
    ], { metalness: 0.45, roughness: 0.4 });
    s.part('brew', 'Bubbling Potion', 'Lighting', '#dcf2ea', (m) => [
      cylinder(0.45, 0.45, 0.08, 20, m, [-0.25, 1.02, 0.25]),
      sphere(0.12, m, [-0.36, 1.14, 0.18]),
      sphere(0.09, m, [-0.1, 1.18, 0.34]),
      sphere(0.07, m, [-0.26, 1.32, 0.22]),
    ], { roughness: 0.2 });
    s.bulb([-0.25, 1.15, 0.25], 0.12);

    // Oak workbench along left wall + mortar & pestle + brass scales
    s.part('alchemist-desk', 'Alchemist Bench', 'Furniture', '#dfd3c4', (m) => [
      box(0.96, 0.1, 2.35, m, [-1.82, 0.96, 0.35]),
      box(0.09, 0.94, 0.09, m, [-2.22, 0.47, -0.74]),
      box(0.09, 0.94, 0.09, m, [-1.42, 0.47, -0.74]),
      box(0.09, 0.94, 0.09, m, [-2.22, 0.47, 1.44]),
      box(0.09, 0.94, 0.09, m, [-1.42, 0.47, 1.44]),
    ]);
    s.part('mortar', 'Mortar & Pestle', 'Props', '#e6e0d8', (m) => [
      cylinder(0.16, 0.12, 0.18, 14, m, [-1.78, 1.1, -0.25]),
      cylinder(0.035, 0.04, 0.28, 8, m, [-1.72, 1.22, -0.22], [0.4, 0, -0.3]),
    ]);
    s.part('scales', 'Brass Scales', 'Props', '#ece2ce', (m) => [
      cylinder(0.12, 0.14, 0.05, 12, m, [-1.8, 1.04, 0.65]),
      cylinder(0.025, 0.025, 0.46, 8, m, [-1.8, 1.28, 0.65]),
      box(0.04, 0.04, 0.56, m, [-1.8, 1.48, 0.65]),
      cylinder(0.12, 0.08, 0.05, 12, m, [-1.8, 1.22, 0.38]),
      cylinder(0.12, 0.08, 0.05, 12, m, [-1.8, 1.22, 0.92]),
    ], { metalness: 0.5, roughness: 0.3 });

    // Glowing Crystal Cluster on right pedestal
    s.part('crystal-pedestal', 'Stone Pedestal', 'Furniture', '#e0ddd8', (m) => [
      box(0.76, 0.85, 0.76, m, [1.55, 0.42, -0.55]),
    ]);
    s.part('crystals', 'Mana Crystals', 'Lighting', '#e4ddf4', (m) => [
      cone(0.18, 0.78, 6, m, [1.55, 1.24, -0.55]),
      cone(0.14, 0.58, 6, m, [1.35, 1.12, -0.45], [0.22, 0, 0.25]),
      cone(0.13, 0.52, 6, m, [1.74, 1.08, -0.64], [-0.2, 0, -0.25]),
      cone(0.11, 0.44, 6, m, [1.58, 1.05, -0.35], [0.28, 0, -0.1]),
    ], { roughness: 0.2 });

    // Spellbook Lectern + Open Tome in front-right
    s.part('lectern', 'Book Lectern', 'Furniture', '#dfd4c5', (m) => [
      cylinder(0.26, 0.3, 0.08, 14, m, [1.45, 0.04, 1.25]),
      cylinder(0.06, 0.07, 1.05, 10, m, [1.45, 0.56, 1.25]),
      box(0.68, 0.08, 0.52, m, [1.45, 1.1, 1.25], [0.35, -0.45, 0]),
    ]);
    s.part('spellbook', 'Open Spellbook', 'Props', '#f3ede3', (m) => [
      box(0.56, 0.1, 0.42, m, [1.45, 1.18, 1.25], [0.35, -0.45, 0]),
    ]);

    // Hollow stone window frame + mullions around the real cut-through left window
    s.part('arch-window', 'Arched Window', 'Room', '#dfd9d2', (m) => makeWindowFrame('left', alchWin, m));
    s.part('hanging-herbs', 'Dried Herb Bundles', 'Plants', '#dde5d9', (m) => [
      // Wall-mounted wooden drying bar + brackets above the potion shelves on the back wall
      cylinder(0.03, 0.03, 1.55, 8, m, [-0.9, 3.38, -2.18], [0, 0, Math.PI / 2]),
      box(0.06, 0.06, 0.24, m, [-1.58, 3.38, -2.3]),
      box(0.06, 0.06, 0.24, m, [-0.22, 3.38, -2.3]),
      // Twine cords + hanging dried herb bundles
      cylinder(0.014, 0.014, 0.2, 6, m, [-1.35, 3.28, -2.18]),
      cone(0.12, 0.34, 8, m, [-1.35, 3.06, -2.18], [Math.PI, 0, 0]),
      cylinder(0.014, 0.014, 0.16, 6, m, [-0.9, 3.3, -2.18]),
      cone(0.12, 0.34, 8, m, [-0.9, 3.1, -2.18], [Math.PI, 0, 0]),
      cylinder(0.014, 0.014, 0.2, 6, m, [-0.45, 3.28, -2.18]),
      cone(0.12, 0.34, 8, m, [-0.45, 3.06, -2.18], [Math.PI, 0, 0]),
    ]);
    s.part('alch-candles', 'Floor Candles', 'Lighting', '#f5eee3', (m) => [
      cylinder(0.07, 0.07, 0.38, 10, m, [-1.1, 0.19, 1.55]),
      cylinder(0.07, 0.07, 0.26, 10, m, [-0.88, 0.13, 1.72]),
      cylinder(0.07, 0.07, 0.32, 10, m, [0.45, 0.16, 1.65]),
    ]);
  },
});

/** 17. Clockwork Observatory */
const clockworkObservatory = defineScene({
  id: 'clockwork-observatory',
  name: 'Clockwork Observatory',
  subtitle: 'Giant brass orrery, dome & star charts',
  description: 'An astronomer tower study with a giant spinning brass orrery, antique wall gears, drafting desk, velvet chair, and lantern.',
  previewGradient: ['#c8d2ec', '#f0dec0'],
  accentLightPosition: [0.0, 2.45, 0.0],
  defaultLighting: {
    ambientColor: '#8f9ed0',
    ambientIntensity: 0.58,
    sunColor: '#ffdcb4',
    sunIntensity: 1.15,
    sunAzimuth: 40,
    sunElevation: 52,
    accentColor: '#ffd070',
    accentIntensity: 2.6,
    accentEnabled: true,
    backdropColor: '#0c1022',
  },
  populate(s) {
    // Round cutaway observatory tower room (circular wooden floor + curved dome walls)
    s.part('floor', 'Observatory Wood', 'Room', '#e2dcd2', (m) => [
      cylinder(2.78, 2.84, 0.36, 40, m, [0, -0.18, 0]),
    ], { roughness: 0.9 });
    s.part('wall-left', 'Dome Left Wall', 'Room', '#eae5dc', (m) => [
      // Curved dome wall pierced with a true circular porthole at angle=π, y=2.25, r=0.64
      piercedArcWall(2.48, 2.78, 3.65, Math.PI * 0.72, Math.PI * 1.25, Math.PI, 2.25, 0.64, m, 0),
      arcWall(2.42, 2.84, 0.16, Math.PI * 0.72, Math.PI * 1.25, 24, m, 3.62),
    ], { roughness: 0.92 });
    s.part('wall-back', 'Dome Back Wall', 'Room', '#e6e1d8', (m) => [
      arcWall(2.48, 2.78, 3.65, Math.PI * 1.25, Math.PI * 1.78, 24, m, 0),
      arcWall(2.42, 2.84, 0.16, Math.PI * 1.25, Math.PI * 1.78, 24, m, 3.62),
    ], { roughness: 0.92 });

    // Celestial brass floor inlay centered in the round room
    s.part('floor-compass', 'Brass Compass Inlay', 'Decor', '#ece2ce', (m) => [
      torus(1.65, 0.04, m, [0.0, 0.02, 0.0], [Math.PI / 2, 0, 0]),
      torus(0.95, 0.03, m, [0.0, 0.02, 0.0], [Math.PI / 2, 0, 0]),
    ], { metalness: 0.45, roughness: 0.35 });

    // Giant Central Brass Orrery (pedestal + rings + glowing sun + planets!)
    s.part('orrery-base', 'Orrery Pedestal', 'Furniture', '#dfd4c5', (m) => [
      cylinder(0.56, 0.68, 0.72, 18, m, [0.0, 0.36, 0.0]),
      cylinder(0.64, 0.64, 0.1, 18, m, [0.0, 0.76, 0.0]),
    ]);
    s.part('orrery-rings', 'Brass Orbit Rings', 'Props', '#ede2cc', (m) => [
      cylinder(0.05, 0.05, 0.95, 10, m, [0.0, 1.25, 0.0]),
      torus(0.62, 0.025, m, [0.0, 1.65, 0.0], [Math.PI / 2, 0, 0]),
      torus(1.02, 0.028, m, [0.0, 1.65, 0.0], [Math.PI / 2 + 0.18, 0.12, 0]),
      torus(1.38, 0.028, m, [0.0, 1.65, 0.0], [Math.PI / 2 - 0.16, -0.15, 0]),
    ], { metalness: 0.55, roughness: 0.28 });
    s.part('orrery-sun', 'Central Sun Orb', 'Lighting', '#f6e8c8', (m) => [
      sphere(0.24, m, [0.0, 1.68, 0.0]),
    ], { roughness: 0.25 });
    s.bulb([0.0, 1.68, 0.0], 0.14);
    s.part('orrery-planets', 'Orbiting Planets', 'Props', '#dfe6f0', (m) => [
      sphere(0.11, m, [0.61, 1.66, 0.0]),
      sphere(0.16, m, [-0.9, 1.82, 0.47]),
      sphere(0.18, m, [1.13, 1.48, -0.73]),
      torus(0.26, 0.03, m, [1.13, 1.48, -0.73], [1.2, 0.3, 0]),
      sphere(0.12, m, [-0.6, 1.54, -1.23]),
    ]);

    // Giant Clockwork Wall Gears hugging the curved back dome wall
    s.part('wall-gears', 'Clockwork Gears', 'Decor', '#e8dcc8', (m) => [
      torus(0.66, 0.1, m, [-0.68, 2.38, -2.35], [0, 0.28, 0]),
      cylinder(0.21, 0.21, 0.1, 14, m, [-0.68, 2.38, -2.35], [Math.PI / 2, 0, -0.28]),
      torus(0.44, 0.08, m, [0.22, 2.74, -2.42], [0, -0.09, 0]),
      cylinder(0.14, 0.14, 0.09, 12, m, [0.22, 2.74, -2.42], [Math.PI / 2, 0, 0.09]),
      torus(0.36, 0.07, m, [0.68, 2.04, -2.34], [0, -0.28, 0]),
    ], { metalness: 0.48, roughness: 0.32 });

    // Round Celestial Rose Window cut right through the curved left wall (angle = 180°)
    s.part('porthole-frame', 'Porthole Frame', 'Room', '#e2d7c6', (m) => [
      curvedPortholeFrame(2.48, 2.78, Math.PI, 2.25, 0.64, 'rose', m),
    ], { metalness: 0.3 });
    s.part('porthole-sky', 'Starry Porthole', 'Room', '#dce4f0', (m) => [
      curvedPortholeGlass(2.63, Math.PI, 2.25, 0.635, m),
    ], { roughness: 0.2, opacity: 0.24 });

    // Astronomer Drafting Desk + Scroll + Chair tucked along the left inner curve
    s.part('drafting-desk', 'Drafting Desk', 'Furniture', '#e0d5c6', (m) => [
      box(0.98, 0.1, 1.48, m, [-1.62, 0.96, 0.15], [0, 0, -0.14]),
      box(0.09, 0.92, 0.09, m, [-2.02, 0.46, -0.5]),
      box(0.09, 0.92, 0.09, m, [-1.22, 0.46, -0.5]),
      box(0.09, 0.92, 0.09, m, [-2.02, 0.46, 0.8]),
      box(0.09, 0.92, 0.09, m, [-1.22, 0.46, 0.8]),
    ]);
    s.part('star-scroll', 'Star Chart Scroll', 'Props', '#f4eee4', (m) => [
      box(0.66, 0.04, 0.96, m, [-1.58, 1.03, 0.15], [0, 0, -0.14]),
      cylinder(0.055, 0.055, 0.68, 12, m, [-1.58, 1.06, 0.65], [0, 0, Math.PI / 2]),
    ]);
    s.part('astro-chair', 'Velvet Chair', 'Furniture', '#eae0d6', (m) => [
      // Velvet swivel seat facing the drafting desk (-X)
      cylinder(0.34, 0.32, 0.12, 18, m, [-0.88, 0.56, 1.02]),
      // Connected backrest + spine post on +X side
      box(0.12, 0.56, 0.6, m, [-0.58, 0.88, 1.02], [0, 0, -0.08]),
      cylinder(0.04, 0.04, 0.28, 8, m, [-0.63, 0.64, 1.02], [0, 0, -0.25]),
      // Pedestal stem & base
      cylinder(0.05, 0.06, 0.52, 10, m, [-0.88, 0.26, 1.02]),
      cylinder(0.27, 0.29, 0.06, 16, m, [-0.88, 0.03, 1.02]),
    ]);

    // Open-front Observatory Bookshelf + Stacked Atlases angled along the back-right curve
    const shX = 1.18;
    const shZ = -1.62;
    const shRy = -0.35;
    const shCos = Math.cos(shRy);
    const shSin = Math.sin(shRy);
    const shPt = (lx: number, ly: number, lz: number): [number, number, number] => [
      shX + lx * shCos + lz * shSin,
      ly,
      shZ - lx * shSin + lz * shCos,
    ];
    s.part('astro-shelf', 'Atlas Bookcase', 'Furniture', '#dfd4c5', (m) => [
      box(1.26, 2.52, 0.08, m, shPt(0, 1.26, -0.24), [0, shRy, 0]),
      box(0.1, 2.52, 0.5, m, shPt(-0.58, 1.26, 0), [0, shRy, 0]),
      box(0.1, 2.52, 0.5, m, shPt(0.58, 1.26, 0), [0, shRy, 0]),
      box(1.3, 0.1, 0.54, m, shPt(0, 2.52, 0), [0, shRy, 0]),
      box(1.26, 0.08, 0.5, m, shPt(0, 1.84, 0), [0, shRy, 0]),
      box(1.26, 0.08, 0.5, m, shPt(0, 1.26, 0), [0, shRy, 0]),
      box(1.26, 0.08, 0.5, m, shPt(0, 0.66, 0), [0, shRy, 0]),
      box(1.3, 0.12, 0.54, m, shPt(0, 0.06, 0), [0, shRy, 0]),
    ]);
    s.part('atlas-books', 'Star Atlases', 'Props', '#eae1d6', (m) => [
      box(0.16, 0.42, 0.3, m, shPt(-0.36, 2.09, 0.06), [0, shRy, 0]),
      box(0.16, 0.46, 0.3, m, shPt(-0.14, 2.11, 0.06), [0, shRy, 0]),
      box(0.16, 0.4, 0.3, m, shPt(0.1, 2.08, 0.06), [0, shRy, 0]),
      box(0.16, 0.44, 0.3, m, shPt(0.34, 2.1, 0.06), [0, shRy, 0]),
      box(0.46, 0.14, 0.32, m, shPt(0, 1.37, 0.06), [0, shRy, 0]),
      box(0.42, 0.14, 0.3, m, shPt(0, 1.51, 0.06), [0, shRy, 0]),
    ]);

    // Antique Standing Astrolabe / Telescope in front right
    s.part('standing-scope', 'Brass Astrolabe', 'Props', '#ede3d0', (m) => [
      cylinder(0.26, 0.3, 0.08, 16, m, [1.52, 0.04, 1.18]),
      cylinder(0.05, 0.06, 1.05, 10, m, [1.52, 0.56, 1.18]),
      torus(0.38, 0.035, m, [1.52, 1.42, 1.18], [0.3, 0.4, 0]),
      torus(0.28, 0.03, m, [1.52, 1.42, 1.18], [-0.4, -0.3, 0]),
    ], { metalness: 0.5, roughness: 0.3 });

    // Potted fern in front left (tucked cleanly inside the circular floor)
    const plant = makePlantParts(-1.28, 0, 1.72, 0.85);
    s.part('obs-pot', 'Brass Planter', 'Plants', '#e3d9cc', plant.pot);
    s.part('obs-leaves', 'Tower Fern', 'Plants', '#dfe6dc', plant.leaves);
  },
});

/** 18. Cozy Train Car */
const cozyTrainCar = defineScene({
  id: 'cozy-train-car',
  name: 'Cozy Train Car',
  subtitle: 'Sleeper booth, brass lamp & luggage rack',
  description: 'A vintage overnight sleeper train compartment with plush facing seats, walnut table, brass table lamp, curtains, and suitcases.',
  previewGradient: ['#e8d4c8', '#c8d6e6'],
  accentLightPosition: [-0.95, 1.42, -0.15],
  defaultLighting: {
    ambientColor: '#f5e2cc',
    ambientIntensity: 0.64,
    sunColor: '#ffd4a6',
    sunIntensity: 1.2,
    sunAzimuth: 36,
    sunElevation: 46,
    accentColor: '#ffc266',
    accentIntensity: 2.5,
    accentEnabled: true,
    backdropColor: '#121322',
  },
  populate(s) {
    const trainWin = { center: -0.15, width: 2.58, yCenter: 1.98, height: 1.42 };
    addCutawayWalls(s, {
      floorLabel: 'Compartment Floor',
      leftLabel: 'Window Wall',
      backLabel: 'Wood Panel Wall',
      wallHeight: 3.55,
      leftWindow: trainWin,
    });

    // Runner carpet down train aisle
    s.part('aisle-runner', 'Aisle Carpet Runner', 'Decor', '#ece1d6', (m) => [
      box(1.55, 0.04, 4.85, m, [1.28, 0.02, 0.1]),
    ], { roughness: 0.96 });

    // Panoramic framed train window (real cut-through opening + translucent glass + curtains)
    s.part('train-window-frame', 'Window Frame', 'Room', '#dfd4c5', (m) => makeWindowFrame('left', trainWin, m));
    s.part('train-window-view', 'Night Window Glass', 'Room', '#d8e2ee', (m) => [
      box(0.04, 1.42, 2.58, m, [-2.55, 1.98, -0.15]),
    ], { roughness: 0.22, opacity: 0.26 });
    s.part('curtains', 'Window Curtains', 'Decor', '#eee3d8', (m) => [
      box(0.16, 1.68, 0.42, m, [-2.22, 1.98, -1.35]),
      box(0.16, 1.68, 0.42, m, [-2.22, 1.98, 1.05]),
    ], { roughness: 0.92 });

    // Facing Plush Booth Bench #1 (back) & Bench #2 (front)
    s.part('booth-back', 'North Booth Seat', 'Furniture', '#eae0d4', (m) => [
      box(1.85, 0.44, 0.96, m, [-1.25, 0.44, -1.55]),
      box(1.85, 1.05, 0.26, m, [-1.25, 0.96, -1.96]),
      box(0.22, 0.56, 0.96, m, [-0.38, 0.68, -1.55]),
    ], { roughness: 0.9 });
    s.part('booth-front', 'South Booth Seat', 'Furniture', '#eae0d4', (m) => [
      box(1.85, 0.44, 0.96, m, [-1.25, 0.44, 1.25]),
      box(1.85, 1.05, 0.26, m, [-1.25, 0.96, 1.66]),
      box(0.22, 0.56, 0.96, m, [-0.38, 0.68, 1.25]),
    ], { roughness: 0.9 });
    s.part('booth-pillows', 'Booth Pillows', 'Decor', '#f4ede4', (m) => [
      box(0.46, 0.4, 0.18, m, [-1.65, 0.86, -1.72], [0.16, 0.18, 0]),
      box(0.46, 0.4, 0.18, m, [-1.65, 0.86, 1.42], [-0.16, -0.18, 0]),
    ], { roughness: 0.95 });

    // Walnut folding dining table between the seats
    s.part('train-table', 'Walnut Booth Table', 'Furniture', '#dfd3c4', (m) => [
      box(1.65, 0.09, 1.15, m, [-1.35, 0.92, -0.15]),
      cylinder(0.08, 0.1, 0.9, 12, m, [-1.35, 0.45, -0.15]),
      cylinder(0.32, 0.36, 0.06, 16, m, [-1.35, 0.03, -0.15]),
    ]);

    // Brass Train Table Lamp + shade + glowing bulb
    s.part('train-lamp-base', 'Brass Lamp Base', 'Lighting', '#e8dcc6', (m) => [
      cylinder(0.14, 0.16, 0.06, 14, m, [-1.82, 1.0, -0.15]),
      cylinder(0.03, 0.03, 0.38, 10, m, [-1.82, 1.22, -0.15]),
    ], { metalness: 0.45 });
    s.part('train-lamp-shade', 'Pleated Shade', 'Lighting', '#f5ede0', (m) => [
      cone(0.24, 0.24, 16, m, [-1.82, 1.48, -0.15]),
    ]);
    s.bulb([-1.82, 1.38, -0.15], 0.1);

    // Teapot, teacup, saucer & paperback novel on table
    s.part('train-tea', 'Teapot & Cup', 'Props', '#f3ede5', (m) => [
      sphere(0.14, m, [-1.15, 1.08, -0.35]),
      cylinder(0.08, 0.07, 0.13, 12, m, [-1.05, 1.04, 0.08]),
      cylinder(0.13, 0.11, 0.03, 14, m, [-1.05, 0.98, 0.08]),
    ], { roughness: 0.38 });
    s.part('train-book', 'Travel Novel', 'Props', '#e6dcd0', (m) => [
      box(0.38, 0.07, 0.28, m, [-0.88, 1.0, -0.18], [0, 0.28, 0]),
    ]);

    // Overhead Brass Luggage Rack + Vintage Suitcases
    s.part('luggage-rack', 'Brass Luggage Rack', 'Room', '#e6dac4', (m) => [
      box(0.75, 0.06, 2.65, m, [-2.0, 2.95, -0.15]),
    ], { metalness: 0.45 });
    s.part('suitcase-top', 'Overhead Suitcase', 'Props', '#e4d8ca', (m) => [
      box(0.56, 0.34, 0.92, m, [-1.98, 3.16, -0.55]),
      box(0.48, 0.28, 0.68, m, [-1.98, 3.13, 0.42]),
    ]);

    // Leather suitcase & brass rolling tea cart in aisle
    s.part('floor-suitcase', 'Leather Suitcase', 'Props', '#e2d5c6', (m) => [
      box(0.42, 0.72, 0.86, m, [1.58, 0.36, -1.68], [0, -0.18, 0]),
      torus(0.1, 0.025, m, [1.58, 0.74, -1.68]),
    ]);
    s.part('tea-cart', 'Rolling Tea Cart', 'Furniture', '#e0d5c5', (m) => [
      box(0.86, 0.07, 1.18, m, [1.38, 0.88, 0.55]),
      box(0.86, 0.07, 1.18, m, [1.38, 0.32, 0.55]),
      cylinder(0.03, 0.03, 0.88, 8, m, [0.98, 0.46, 0.02]),
      cylinder(0.03, 0.03, 0.88, 8, m, [1.78, 0.46, 0.02]),
      cylinder(0.03, 0.03, 0.88, 8, m, [0.98, 0.46, 1.08]),
      cylinder(0.03, 0.03, 0.88, 8, m, [1.78, 0.46, 1.08]),
    ]);
    s.part('cart-pastries', 'Pastry Cloche', 'Props', '#f1e9dd', (m) => [
      cylinder(0.24, 0.24, 0.05, 16, m, [1.38, 0.94, 0.55]),
      sphere(0.22, m, [1.38, 1.06, 0.55], [1, 0.75, 1]),
    ], { roughness: 0.35 });

    // Vintage route map on back wall
    s.part('route-map', 'Framed Route Map', 'Decor', '#efe7dc', (m) => [
      box(1.55, 0.95, 0.06, m, [0.75, 2.25, -2.36]),
    ]);
  },
});

/** 19. Artist Atelier */
const artistAtelier = defineScene({
  id: 'artist-atelier',
  name: 'Artist Atelier',
  subtitle: 'Wooden easel, paint cart & skylight',
  description: 'A bright painter studio with a tall wooden easel, framed canvas, rolling paint cart, sculpture bust, and rolled canvases.',
  previewGradient: ['#f2dfd0', '#d6e2ec'],
  accentLightPosition: [-1.15, 2.65, -0.55],
  defaultLighting: {
    ambientColor: '#f6f4ee',
    ambientIntensity: 0.76,
    sunColor: '#fff6de',
    sunIntensity: 1.4,
    sunAzimuth: 48,
    sunElevation: 58,
    accentColor: '#ffd485',
    accentIntensity: 1.8,
    accentEnabled: true,
    backdropColor: '#131522',
  },
  populate(s) {
    const atelierWin = { center: 0.2, width: 1.92, yCenter: 1.98, height: 2.12 };
    addCutawayWalls(s, {
      floorLabel: 'Paint Studio Floor',
      leftLabel: 'Brick Left Wall',
      backLabel: 'Gallery Back Wall',
      wallHeight: 3.7,
      leftWindow: atelierWin,
    });

    // Tall Studio Window on left wall (real cut-through opening + hollow frame + translucent glass)
    s.part('studio-win-frame', 'Tall Studio Window', 'Room', '#e0d6c8', (m) => makeWindowFrame('left', atelierWin, m));
    s.part('studio-win-glass', 'North Light Glass', 'Room', '#e0e9f0', (m) => [
      box(0.04, 2.12, 1.92, m, [-2.55, 1.98, 0.2]),
    ], { roughness: 0.2, opacity: 0.25 });

    // Paint-splattered canvas dropcloth rug
    s.part('dropcloth', 'Canvas Dropcloth', 'Decor', '#f1ebe2', (m) => [
      box(2.75, 0.04, 2.55, m, [0.1, 0.02, 0.35]),
    ], { roughness: 0.96 });

    // Tall Wooden A-Frame Easel + Stretched Painting Canvas
    s.part('easel', 'Wooden Easel', 'Furniture', '#dfd3c4', (m) => [
      box(0.09, 2.45, 0.09, m, [-0.55, 1.2, -0.25], [-0.14, 0.35, 0.12]),
      box(0.09, 2.45, 0.09, m, [0.25, 1.2, -0.55], [-0.14, 0.35, -0.12]),
      box(0.09, 2.35, 0.09, m, [-0.32, 1.15, -0.95], [0.25, 0.35, 0]),
      box(1.18, 0.08, 0.16, m, [-0.12, 1.05, -0.28], [0, 0.35, 0]),
    ]);
    s.part('canvas-frame', 'Painting Canvas', 'Decor', '#f6f2eb', (m) => [
      box(1.08, 1.28, 0.07, m, [-0.14, 1.72, -0.44], [-0.14, 0.35, 0]),
    ], { roughness: 0.85 });

    // Artist Drafting Stool
    s.part('artist-stool', 'Painter Stool', 'Furniture', '#e0d5c6', (m) => [
      cylinder(0.28, 0.28, 0.08, 16, m, [0.38, 0.68, 0.88]),
      cylinder(0.04, 0.04, 0.66, 8, m, [0.24, 0.33, 0.76]),
      cylinder(0.04, 0.04, 0.66, 8, m, [0.52, 0.33, 0.76]),
      cylinder(0.04, 0.04, 0.66, 8, m, [0.24, 0.33, 1.0]),
      cylinder(0.04, 0.04, 0.66, 8, m, [0.52, 0.33, 1.0]),
    ]);

    // Rolling Paint Cart + Paint Tubes + Brush Jar + Palette
    s.part('paint-cart', 'Rolling Paint Cart', 'Furniture', '#e3dcd2', (m) => [
      box(0.92, 0.08, 0.68, m, [1.28, 0.88, 0.15]),
      box(0.92, 0.08, 0.68, m, [1.28, 0.42, 0.15]),
      cylinder(0.03, 0.03, 0.88, 8, m, [0.86, 0.44, -0.14]),
      cylinder(0.03, 0.03, 0.88, 8, m, [1.7, 0.44, -0.14]),
      cylinder(0.03, 0.03, 0.88, 8, m, [0.86, 0.44, 0.44]),
      cylinder(0.03, 0.03, 0.88, 8, m, [1.7, 0.44, 0.44]),
    ]);
    s.part('paint-palette', 'Wood Palette', 'Props', '#eadcc8', (m) => [
      cylinder(0.24, 0.24, 0.03, 18, m, [1.1, 0.94, 0.18]),
    ]);
    s.part('paint-jars', 'Paint Jars & Brushes', 'Props', '#eee3d8', (m) => [
      cylinder(0.08, 0.08, 0.22, 12, m, [1.5, 1.03, 0.02]),
      cylinder(0.08, 0.08, 0.2, 12, m, [1.5, 1.02, 0.28]),
      cylinder(0.02, 0.02, 0.36, 6, m, [1.48, 1.18, 0.02], [0.15, 0, 0.1]),
      cylinder(0.02, 0.02, 0.34, 6, m, [1.53, 1.16, 0.04], [-0.12, 0, -0.12]),
    ]);

    // Classical Plaster Bust on Column Pedestal (back right)
    s.part('bust-pedestal', 'Studio Pedestal', 'Furniture', '#e6e1da', (m) => [
      cylinder(0.32, 0.36, 1.15, 14, m, [1.72, 0.58, -1.62]),
      box(0.72, 0.1, 0.72, m, [1.72, 1.2, -1.62]),
    ]);
    s.part('plaster-bust', 'Sculpture Bust', 'Decor', '#f4f0ea', (m) => [
      cylinder(0.18, 0.24, 0.28, 14, m, [1.72, 1.4, -1.62]),
      sphere(0.22, m, [1.72, 1.72, -1.62], [0.9, 1.12, 0.95]),
    ]);

    // Leaning Gallery Canvases + Rolled Canvas Basket along back wall
    s.part('leaning-art-a', 'Framed Canvas A', 'Decor', '#ede4d8', (m) => [
      box(0.95, 1.15, 0.08, m, [-1.25, 0.62, -2.18], [-0.14, 0, 0]),
    ]);
    s.part('leaning-art-b', 'Framed Canvas B', 'Decor', '#e4dcd0', (m) => [
      box(0.82, 0.96, 0.08, m, [-0.35, 0.52, -2.12], [-0.18, 0.08, 0]),
    ]);
    s.part('canvas-basket', 'Canvas Basket', 'Props', '#e2d7c8', (m) => [
      cylinder(0.3, 0.24, 0.52, 14, m, [0.58, 0.26, -1.92]),
    ]);
    s.part('rolled-canvases', 'Rolled Canvases', 'Props', '#f5f0e8', (m) => [
      cylinder(0.06, 0.06, 0.95, 10, m, [0.5, 0.62, -1.94], [0.1, 0, 0.12]),
      cylinder(0.06, 0.06, 0.88, 10, m, [0.66, 0.58, -1.88], [-0.08, 0, -0.14]),
      cylinder(0.06, 0.06, 0.92, 10, m, [0.58, 0.6, -1.98], [-0.12, 0, 0.05]),
    ]);

    // Studio Wall Gallery + Swing-Arm Lamp
    s.part('wall-gallery', 'Wall Sketches', 'Decor', '#f2ece3', (m) => [
      box(0.68, 0.84, 0.05, m, [-1.15, 2.38, -2.37]),
      box(0.68, 0.84, 0.05, m, [-0.25, 2.38, -2.37]),
      box(0.68, 0.84, 0.05, m, [0.65, 2.38, -2.37]),
    ]);
    s.part('studio-spot', 'Studio Spotlight', 'Lighting', '#e4ddd4', (m) => [
      cylinder(0.025, 0.025, 0.85, 8, m, [-0.2, 3.25, -0.25]),
      cone(0.28, 0.26, 16, m, [-0.2, 2.75, -0.25]),
    ]);
    s.bulb([-0.2, 2.6, -0.25], 0.12);

    // Potted Fiddle-Leaf Fig in front left
    const fig = makePlantParts(-1.68, 0, 1.65, 0.95);
    s.part('atelier-pot', 'Studio Planter', 'Plants', '#e3d9cc', fig.pot);
    s.part('atelier-leaves', 'Fiddle-Leaf Fig', 'Plants', '#dfe6dc', fig.leaves);
  },
});

/** 20. Cat Cafe Lounge */
const catCafeLounge = defineScene({
  id: 'cat-cafe-lounge',
  name: 'Cat Cafe Lounge',
  subtitle: 'Cat tree, wall shelves, sofa & kitties',
  description: 'A cozy neighborhood cat cafe with a multi-tier cat tree, wall climbing steps, plush sofa, latte table, and three sleepy cats.',
  previewGradient: ['#f4dfd2', '#dfeae0'],
  accentLightPosition: [0.15, 2.55, 0.35],
  defaultLighting: {
    ambientColor: '#fff4e6',
    ambientIntensity: 0.74,
    sunColor: '#ffedc8',
    sunIntensity: 1.38,
    sunAzimuth: 44,
    sunElevation: 56,
    accentColor: '#ffca78',
    accentIntensity: 1.9,
    accentEnabled: true,
    backdropColor: '#141524',
  },
  populate(s) {
    const cafeWin = { center: 0.65, width: 1.62, yCenter: 2.02, height: 1.34 };
    addCutawayWalls(s, {
      floorLabel: 'Warm Oak Floor',
      leftLabel: 'Cafe Left Wall',
      backLabel: 'Climbing Wall',
      wallHeight: 3.65,
      leftWindow: cafeWin,
    });

    // Multi-tier Cat Tree Tower in back-left corner
    s.part('cat-tree-posts', 'Scratching Posts', 'Furniture', '#e4d8c6', (m) => [
      cylinder(0.1, 0.1, 1.35, 12, m, [-1.62, 0.72, -1.62]),
      cylinder(0.1, 0.1, 2.15, 12, m, [-1.02, 1.12, -1.78]),
    ]);
    s.part('cat-tree-platforms', 'Cat Tree Perches', 'Furniture', '#efe6da', (m) => [
      box(1.25, 0.1, 0.95, m, [-1.32, 0.08, -1.68]),
      box(0.76, 0.62, 0.68, m, [-1.62, 1.48, -1.62]),
      cylinder(0.42, 0.42, 0.1, 18, m, [-1.02, 2.22, -1.78]),
    ], { roughness: 0.95 });

    // Wall Cat Climbing Shelves along back wall
    s.part('cat-wall-shelves', 'Wall Cat Steps', 'Furniture', '#dfd4c5', (m) => [
      box(0.78, 0.08, 0.38, m, [0.05, 1.65, -2.2]),
      box(0.82, 0.08, 0.38, m, [0.95, 2.15, -2.2]),
      box(0.78, 0.08, 0.38, m, [1.75, 1.55, -2.2]),
    ]);

    // Cozy Round Cafe Rug
    s.part('cafe-rug', 'Soft Cafe Rug', 'Decor', '#efe6da', (m) => [
      cylinder(1.65, 1.65, 0.05, 32, m, [0.2, 0.025, 0.45]),
    ], { roughness: 0.96 });

    // Plush Cafe Sofa along right back + throw pillows
    s.part('cafe-sofa', 'Lounge Sofa', 'Furniture', '#ebe1d6', (m) => [
      box(2.15, 0.4, 0.98, m, [0.85, 0.38, -1.45]),
      box(2.15, 0.72, 0.26, m, [0.85, 0.84, -1.86]),
      box(0.22, 0.62, 0.98, m, [-0.18, 0.6, -1.45]),
      box(0.22, 0.62, 0.98, m, [1.88, 0.6, -1.45]),
    ], { roughness: 0.92 });
    s.part('cafe-pillows', 'Paw Cushions', 'Decor', '#f4ede4', (m) => [
      box(0.45, 0.4, 0.18, m, [0.28, 0.78, -1.62], [-0.15, 0.15, 0]),
      box(0.45, 0.4, 0.18, m, [1.42, 0.78, -1.62], [-0.15, -0.15, 0]),
    ], { roughness: 0.95 });

    // Low Coffee Table + 2 Cat Mugs + Cake Slice Plate
    s.part('cafe-table', 'Low Cafe Table', 'Furniture', '#e1d7c8', (m) => [
      box(1.38, 0.09, 0.86, m, [0.45, 0.46, 0.38]),
      box(0.08, 0.44, 0.08, m, [-0.16, 0.22, 0.02]),
      box(0.08, 0.44, 0.08, m, [1.06, 0.22, 0.02]),
      box(0.08, 0.44, 0.08, m, [-0.16, 0.22, 0.74]),
      box(0.08, 0.44, 0.08, m, [1.06, 0.22, 0.74]),
    ]);
    s.part('cat-mugs', 'Latte Mugs', 'Props', '#f4efe7', (m) => [
      cylinder(0.1, 0.09, 0.17, 14, m, [0.15, 0.59, 0.32]),
      cylinder(0.1, 0.09, 0.17, 14, m, [0.78, 0.59, 0.44]),
    ], { roughness: 0.4 });
    s.part('cake-plate', 'Matcha Cake Plate', 'Props', '#eee4d8', (m) => [
      cylinder(0.22, 0.2, 0.04, 16, m, [0.46, 0.53, 0.38]),
      box(0.22, 0.16, 0.18, m, [0.46, 0.62, 0.38]),
    ]);

    // Three Cute Colorable Cats! (Belly-lounging perch kitty, sofa loaf kitty, curled rug kitty!)
    s.part('cat-perch', 'Top Perch Kitty', 'Friends', '#efe5d8', (m) => [
      makeDetailedCat('lounging', [-1.02, 2.27, -1.78], -0.78, 0.96, m),
    ]);
    s.part('cat-sofa', 'Sofa Kitty', 'Friends', '#e8dfd4', (m) => [
      makeDetailedCat('loaf', [0.85, 0.58, -1.42], -1.2, 1.0, m),
    ]);
    s.part('cat-rug', 'Sleepy Rug Kitty', 'Friends', '#f2e8dc', (m) => [
      makeDetailedCat('curled', [-0.55, 0.05, 1.32], 0.35, 1.0, m),
    ]);

    // Cat food bowls + cozy cat bed + left cafe window
    s.part('cat-bowls', 'Food & Water Bowls', 'Props', '#eae2d8', (m) => [
      cylinder(0.16, 0.18, 0.1, 14, m, [-1.85, 0.05, 0.45]),
      cylinder(0.16, 0.18, 0.1, 14, m, [-1.85, 0.05, 0.88]),
    ], { roughness: 0.4 });
    s.part('cafe-window', 'Cafe Window', 'Room', '#e0d6c8', (m) => makeWindowFrame('left', cafeWin, m));
    s.part('cafe-window-sky', 'Sunny Window', 'Room', '#dde8f0', (m) => [
      box(0.04, 1.34, 1.62, m, [-2.55, 2.02, 0.65]),
    ], { roughness: 0.22, opacity: 0.26 });

    // Hanging Paper Globe Pendant + Potted Catnip
    s.part('cafe-pendant', 'Cafe Globe Lamp', 'Lighting', '#f6efe4', (m) => [
      cylinder(0.025, 0.025, 1.0, 8, m, [0.35, 3.15, 0.35]),
      sphere(0.28, m, [0.35, 2.55, 0.35]),
    ]);
    s.bulb([0.35, 2.55, 0.35], 0.14);

    const catnip = makePlantParts(1.85, 0, 1.35, 0.9);
    s.part('catnip-pot', 'Catnip Planter', 'Plants', '#e3d9cc', catnip.pot);
    s.part('catnip-leaves', 'Potted Catnip', 'Plants', '#dfe6dc', catnip.leaves);
  },
});

export const WHIMSICAL_SPACES_SCENES: SceneDefinition[] = [
  alchemistWorkshop,
  clockworkObservatory,
  cozyTrainCar,
  artistAtelier,
  catCafeLounge,
];
