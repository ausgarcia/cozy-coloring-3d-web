import type { SceneDefinition } from '../types';

export interface GridCoord {
  /** Column offset from center (0 = center, + = right, - = left) */
  col: number;
  /** Row offset from center (0 = center, + = down, - = up) */
  row: number;
}

export type TileLockState = 'unlocked' | 'frontier' | 'fog';

export interface WorldTilePlacement {
  scene: SceneDefinition;
  col: number;
  row: number;
  key: string;
}

export function coordKey(col: number, row: number): string {
  return `${col},${row}`;
}

/**
 * Generates an unbounded sequence of grid coordinates radiating outward from (0, 0)
 * by Manhattan distance (and clockwise angle within each ring).
 * Every tile at distance d >= 1 is guaranteed to be orthogonally adjacent to an
 * earlier tile at distance d - 1, so unlocking always expands smoothly outward
 * no matter how many scenes are added.
 */
export function generateOutwardCoords(count: number): GridCoord[] {
  if (count <= 0) return [];
  const coords: GridCoord[] = [{ col: 0, row: 0 }];
  if (count === 1) return coords;

  let dist = 1;
  while (coords.length < count) {
    const ring: GridCoord[] = [];
    // Walk diamond ring of Manhattan distance `dist` clockwise starting from North (0, -dist)
    for (let i = 0; i < dist; i++) ring.push({ col: i, row: -dist + i });
    for (let i = 0; i < dist; i++) ring.push({ col: dist - i, row: i });
    for (let i = 0; i < dist; i++) ring.push({ col: -i, row: dist - i });
    for (let i = 0; i < dist; i++) ring.push({ col: -dist + i, row: -i });

    for (const pt of ring) {
      if (coords.length >= count) break;
      coords.push(pt);
    }
    dist++;
  }

  return coords;
}

export function buildWorldMap(scenes: SceneDefinition[]): {
  tiles: WorldTilePlacement[];
  tileById: Map<string, WorldTilePlacement>;
  tileByKey: Map<string, WorldTilePlacement>;
} {
  const coords = generateOutwardCoords(scenes.length);
  const tiles: WorldTilePlacement[] = [];
  const tileById = new Map<string, WorldTilePlacement>();
  const tileByKey = new Map<string, WorldTilePlacement>();

  scenes.forEach((scene, index) => {
    const { col, row } = coords[index];
    const key = coordKey(col, row);
    const placement: WorldTilePlacement = { scene, col, row, key };
    tiles.push(placement);
    tileById.set(scene.id, placement);
    tileByKey.set(key, placement);
  });

  return { tiles, tileById, tileByKey };
}

export function getOrthogonalNeighbors(
  tileByKey: Map<string, WorldTilePlacement>,
  col: number,
  row: number
): WorldTilePlacement[] {
  const dirs: [number, number][] = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ];
  const result: WorldTilePlacement[] = [];
  for (const [dc, dr] of dirs) {
    const neighbor = tileByKey.get(coordKey(col + dc, row + dr));
    if (neighbor) result.push(neighbor);
  }
  return result;
}

export function computeLockStates(
  tiles: WorldTilePlacement[],
  tileByKey: Map<string, WorldTilePlacement>,
  percentBySceneId: Map<string, number>,
  coloredCountBySceneId: Map<string, number>
): Map<string, TileLockState> {
  const unlockedIds = new Set<string>();

  for (const tile of tiles) {
    const isCenter = tile.col === 0 && tile.row === 0;
    const hasExistingProgress = (coloredCountBySceneId.get(tile.scene.id) ?? 0) > 0;
    const neighbors = getOrthogonalNeighbors(tileByKey, tile.col, tile.row);
    const hasCompletedNeighbor = neighbors.some(
      (n) => (percentBySceneId.get(n.scene.id) ?? 0) === 100
    );

    if (isCenter || hasExistingProgress || hasCompletedNeighbor) {
      unlockedIds.add(tile.scene.id);
    }
  }

  const states = new Map<string, TileLockState>();
  for (const tile of tiles) {
    if (unlockedIds.has(tile.scene.id)) {
      states.set(tile.scene.id, 'unlocked');
    } else {
      const neighbors = getOrthogonalNeighbors(tileByKey, tile.col, tile.row);
      const adjacentToUnlocked = neighbors.some((n) => unlockedIds.has(n.scene.id));
      states.set(tile.scene.id, adjacentToUnlocked ? 'frontier' : 'fog');
    }
  }

  return states;
}

/**
 * Given the current pan offset (in px where pan = (-col * stride, -row * stride) centers a tile),
 * returns the placement closest to the viewport center.
 */
export function findClosestTile(
  tiles: WorldTilePlacement[],
  panX: number,
  panY: number,
  stride: number
): WorldTilePlacement {
  let best = tiles[0];
  let bestDistSq = Infinity;
  for (const tile of tiles) {
    const dx = tile.col * stride + panX;
    const dy = tile.row * stride + panY;
    const dSq = dx * dx + dy * dy;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      best = tile;
    }
  }
  return best;
}
