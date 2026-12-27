import { Check, LocateFixed, Lock, Play, Sparkles } from 'lucide-react';
import { type PointerEvent as ReactPointerEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SCENES } from '../scenes';
import { renderSceneSnapshots } from '../scenes/renderSnapshot';
import {
  buildWorldMap,
  computeLockStates,
  findClosestTile,
  getOrthogonalNeighbors,
  type TileLockState,
} from '../scenes/worldGrid';
import { getCompletionStats, loadSceneProgress } from '../storage';

interface HomePageProps {
  onSelectScene: (sceneId: string) => void;
}

const TILE_SIZE = 92;
const TILE_GAP = 12;
const STRIDE = TILE_SIZE + TILE_GAP;

// In-memory snapshot cache keyed by sceneId -> { updatedAt, dataUrl } so returning Home is instant
const snapshotCache = new Map<string, { updatedAt: number; url: string }>();

export function HomePage({ onSelectScene }: HomePageProps) {
  const sceneStats = useMemo(
    () =>
      SCENES.map((scene) => {
        const progress = loadSceneProgress(scene);
        const stats = getCompletionStats(scene, progress.colors);
        return { scene, progress, stats };
      }),
    []
  );

  const statById = useMemo(
    () => new Map(sceneStats.map((entry) => [entry.scene.id, entry])),
    [sceneStats]
  );

  const { tiles, tileById, tileByKey } = useMemo(() => buildWorldMap(SCENES), []);

  const bounds = useMemo(() => {
    let minCol = 0;
    let maxCol = 0;
    let minRow = 0;
    let maxRow = 0;
    for (const t of tiles) {
      if (t.col < minCol) minCol = t.col;
      if (t.col > maxCol) maxCol = t.col;
      if (t.row < minRow) minRow = t.row;
      if (t.row > maxRow) maxRow = t.row;
    }
    return { minCol, maxCol, minRow, maxRow };
  }, [tiles]);

  const lockStates = useMemo(() => {
    const percentMap = new Map<string, number>();
    const coloredMap = new Map<string, number>();
    for (const { scene, stats } of sceneStats) {
      percentMap.set(scene.id, stats.percent);
      coloredMap.set(scene.id, stats.colored);
    }
    return computeLockStates(tiles, tileByKey, percentMap, coloredMap);
  }, [tiles, tileByKey, sceneStats]);

  // Default centered tile: most recently played unlocked scene, or the center scene (0, 0)
  const defaultSelectedId = useMemo(() => {
    let bestId = tiles[0]?.scene.id ?? '';
    let bestUpdated = 0;
    for (const { scene, progress } of sceneStats) {
      if (lockStates.get(scene.id) === 'unlocked' && progress.updatedAt > bestUpdated) {
        bestUpdated = progress.updatedAt;
        bestId = scene.id;
      }
    }
    return bestId;
  }, [tiles, lockStates, sceneStats]);

  const [selectedId, setSelectedId] = useState<string>(defaultSelectedId);

  const initialTile = tileById.get(defaultSelectedId) ?? tiles[0];
  const [pan, setPan] = useState<{ x: number; y: number }>(() => ({
    x: -(initialTile?.col ?? 0) * STRIDE,
    y: -(initialTile?.row ?? 0) * STRIDE,
  }));
  const [isDragging, setIsDragging] = useState(false);

  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startPanX: number;
    startPanY: number;
    curPanX: number;
    curPanY: number;
    moved: boolean;
    tappedSceneId: string | null;
  } | null>(null);

  const [snapshots, setSnapshots] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const { scene, progress } of sceneStats) {
      const hit = snapshotCache.get(scene.id);
      if (hit && hit.updatedAt === progress.updatedAt) {
        initial[scene.id] = hit.url;
      }
    }
    return initial;
  });

  // Render 3D snapshots only for unlocked + frontier scenes (unlocked prioritized first)
  useEffect(() => {
    let cancelled = false;
    const needed = sceneStats
      .filter(({ scene, progress }) => {
        const state = lockStates.get(scene.id);
        if (state === 'fog') return false;
        const hit = snapshotCache.get(scene.id);
        return !hit || hit.updatedAt !== progress.updatedAt;
      })
      .sort((a, b) => {
        const sa = lockStates.get(a.scene.id) === 'unlocked' ? 0 : 1;
        const sb = lockStates.get(b.scene.id) === 'unlocked' ? 0 : 1;
        return sa - sb;
      });

    if (needed.length === 0) return;

    const BATCH_SIZE = 4;
    let idx = 0;
    let timerId: number | null = null;

    const runBatch = () => {
      if (cancelled || idx >= needed.length) return;
      const slice = needed.slice(idx, idx + BATCH_SIZE);
      idx += BATCH_SIZE;

      const rendered = renderSceneSnapshots(
        slice.map(({ scene, progress }) => ({
          sceneDef: scene,
          colors: progress.colors,
          lighting: progress.lighting,
        }))
      );

      for (const { scene, progress } of slice) {
        const url = rendered[scene.id];
        if (url) {
          snapshotCache.set(scene.id, { updatedAt: progress.updatedAt, url });
        }
      }

      if (!cancelled) {
        setSnapshots((prev) => ({ ...prev, ...rendered }));
        if (idx < needed.length) {
          timerId = window.setTimeout(runBatch, 16);
        }
      }
    };

    timerId = window.setTimeout(runBatch, 0);
    return () => {
      cancelled = true;
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [sceneStats, lockStates]);

  const snapToTile = useCallback((sceneId: string) => {
    const target = tileById.get(sceneId);
    if (!target) return;
    setSelectedId(sceneId);
    setPan({ x: -target.col * STRIDE, y: -target.row * STRIDE });
  }, [tileById]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    // Don't hijack clicks on the floating recenter button
    if ((e.target as HTMLElement).closest('.world-recenter-btn')) return;

    const tileEl = (e.target as HTMLElement).closest<HTMLElement>('[data-scene-id]');
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startPanX: pan.x,
      startPanY: pan.y,
      curPanX: pan.x,
      curPanY: pan.y,
      moved: false,
      tappedSceneId: tileEl?.dataset.sceneId ?? null,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) > 6) {
      drag.moved = true;
    }

    const margin = STRIDE * 0.45;
    const minPanX = -bounds.maxCol * STRIDE - margin;
    const maxPanX = -bounds.minCol * STRIDE + margin;
    const minPanY = -bounds.maxRow * STRIDE - margin;
    const maxPanY = -bounds.minRow * STRIDE + margin;

    const nextX = Math.max(minPanX, Math.min(maxPanX, drag.startPanX + dx));
    const nextY = Math.max(minPanY, Math.min(maxPanY, drag.startPanY + dy));
    drag.curPanX = nextX;
    drag.curPanY = nextY;
    setPan({ x: nextX, y: nextY });

    const closest = findClosestTile(tiles, nextX, nextY, STRIDE);
    if (closest && closest.scene.id !== selectedId) {
      setSelectedId(closest.scene.id);
    }
  };

  const finishDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragRef.current = null;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (!drag.moved && drag.tappedSceneId) {
      const tappedId = drag.tappedSceneId;
      const tappedState = lockStates.get(tappedId) ?? 'fog';
      if (tappedId === selectedId && tappedState === 'unlocked') {
        onSelectScene(tappedId);
        return;
      }
      snapToTile(tappedId);
      return;
    }

    // Snap the closest scene cleanly into the center reticle
    const closest = findClosestTile(tiles, drag.curPanX, drag.curPanY, STRIDE);
    if (closest) {
      snapToTile(closest.scene.id);
    }
  };

  const totalObjects = sceneStats.reduce((sum, s) => sum + s.stats.total, 0);
  const totalColored = sceneStats.reduce((sum, s) => sum + s.stats.colored, 0);
  const overallPercent = totalObjects === 0 ? 0 : Math.round((totalColored / totalObjects) * 100);
  const completedScenes = sceneStats.filter((s) => s.stats.percent === 100).length;

  const selectedEntry = statById.get(selectedId) ?? sceneStats[0];
  const selectedState: TileLockState = lockStates.get(selectedEntry.scene.id) ?? 'fog';
  const selectedSnapshot = snapshots[selectedEntry.scene.id];
  const selectedTile = tileById.get(selectedEntry.scene.id);
  const isAtOrigin = selectedTile ? selectedTile.col === 0 && selectedTile.row === 0 : true;

  const unlockHint = useMemo(() => {
    if (selectedState === 'unlocked' || !selectedTile) return '';
    const neighbors = getOrthogonalNeighbors(tileByKey, selectedTile.col, selectedTile.row);
    const unlockedNeighbors = neighbors.filter((n) => lockStates.get(n.scene.id) === 'unlocked');
    if (unlockedNeighbors.length === 1) {
      return `100% ${unlockedNeighbors[0].scene.name} to unlock`;
    }
    if (unlockedNeighbors.length > 1) {
      const names = unlockedNeighbors.map((n) => n.scene.name).join(' or ');
      return `100% ${names} to unlock`;
    }
    return '100% adjacent scenes to reach this tile';
  }, [tileByKey, lockStates, selectedTile, selectedState]);

  return (
    <div className="home-page">
      <header className="home-header-b">
        <div className="home-b-title-row">
          <img src="./icon.svg" alt="" className="home-app-icon sm" />
          <h1>CozyColoring3D</h1>
        </div>
        <div className="home-b-progress">
          <div className="home-b-track">
            <div className="home-b-fill" style={{ width: `${overallPercent}%` }} />
          </div>
          <span className="home-b-pct">
            {completedScenes}/{SCENES.length} done · {overallPercent}%
          </span>
        </div>
      </header>

      <main className="world-layout">
        <section className="world-grid-panel" aria-label="Pannable scene world grid">
          <div
            className={`world-map-viewport ${isDragging ? 'dragging' : ''}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
          >
            <div
              className={`world-map-canvas ${isDragging ? 'dragging' : 'snapping'}`}
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0)`,
              }}
            >
              {tiles.map((tile) => {
                const { scene, col, row } = tile;
                const entry = statById.get(scene.id)!;
                const state = lockStates.get(scene.id) ?? 'fog';
                const isSelected = selectedId === scene.id;
                const isComplete = entry.stats.percent === 100;
                const isCenter = col === 0 && row === 0;
                const snap = snapshots[scene.id];
                const backdrop = entry.progress.lighting.backdropColor;

                return (
                  <div
                    key={scene.id}
                    data-scene-id={scene.id}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (isSelected && state === 'unlocked') {
                          onSelectScene(scene.id);
                        } else {
                          snapToTile(scene.id);
                        }
                      }
                    }}
                    className={`world-tile map-tile ${state} ${isSelected ? 'selected' : ''} ${isComplete ? 'complete' : ''} ${isCenter ? 'center' : ''}`}
                    aria-label={
                      state === 'unlocked'
                        ? `${scene.name}, ${entry.stats.percent}% colored`
                        : 'Locked mystery scene'
                    }
                    style={{
                      width: `${TILE_SIZE}px`,
                      height: `${TILE_SIZE}px`,
                      transform: `translate3d(${col * STRIDE - TILE_SIZE / 2}px, ${row * STRIDE - TILE_SIZE / 2}px, 0)`,
                      ...(state !== 'fog'
                        ? {
                            background: `radial-gradient(circle at 50% 48%, color-mix(in srgb, ${backdrop} 68%, #3c3460 32%) 0%, ${backdrop} 85%)`,
                          }
                        : {}),
                    }}
                  >
                    {state === 'unlocked' && snap && (
                      <img src={snap} alt="" className="world-tile-img" draggable={false} />
                    )}

                    {state === 'frontier' && (
                      <>
                        {snap && (
                          <img
                            src={snap}
                            alt=""
                            className="world-tile-img obscured"
                            draggable={false}
                          />
                        )}
                        <div className="world-tile-veil">
                          <Lock size={18} strokeWidth={2.3} />
                        </div>
                      </>
                    )}

                    {state === 'fog' && (
                      <div className="world-tile-fog-icon">
                        <Lock size={15} strokeWidth={2.1} />
                      </div>
                    )}

                    {state === 'unlocked' && (
                      <span className={`world-tile-badge ${isComplete ? 'complete' : ''}`}>
                        {isComplete ? <Check size={11} strokeWidth={3} /> : `${entry.stats.percent}%`}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Fixed center selection reticle */}
            <div className="world-reticle" aria-hidden="true" />

            {/* Soft edge vignette to cue pannability */}
            <div className="world-map-vignette" aria-hidden="true" />

            {/* Recenter button when panned away from (0,0) */}
            {!isAtOrigin && (
              <button
                type="button"
                className="world-recenter-btn"
                onClick={() => snapToTile(tiles[0].scene.id)}
                title="Back to center"
                aria-label="Back to center"
              >
                <LocateFixed size={14} />
                <span>Center</span>
              </button>
            )}

            <span className="world-pan-hint" aria-hidden="true">
              Drag to pan
            </span>
          </div>
        </section>

        <section className="world-detail-card" aria-live="polite">
          {selectedState === 'unlocked' ? (
            <>
              <div
                className="world-detail-thumb"
                style={{
                  background: `radial-gradient(circle at 50% 48%, color-mix(in srgb, ${selectedEntry.progress.lighting.backdropColor} 68%, #3c3460 32%) 0%, ${selectedEntry.progress.lighting.backdropColor} 72%, #090b14 100%)`,
                }}
                onClick={() => onSelectScene(selectedEntry.scene.id)}
              >
                {selectedSnapshot ? (
                  <img
                    src={selectedSnapshot}
                    alt={`${selectedEntry.scene.name} 3D preview`}
                    className="scene-card-snapshot"
                  />
                ) : (
                  <div className="snapshot-placeholder" />
                )}
              </div>

              <div className="world-detail-body">
                <div className="scene-card-title-row">
                  <h2>{selectedEntry.scene.name}</h2>
                  <span
                    className={`percent-badge ${selectedEntry.stats.percent === 100 ? 'complete' : ''}`}
                  >
                    {selectedEntry.stats.percent}%
                  </span>
                </div>

                <div
                  className="progress-track"
                  aria-label={`${selectedEntry.stats.percent}% colored`}
                >
                  <div
                    className="progress-fill"
                    style={{ width: `${selectedEntry.stats.percent}%` }}
                  />
                </div>

                <div className="world-detail-actions">
                  <span className="object-count">
                    {selectedEntry.stats.colored} / {selectedEntry.stats.total} colored
                  </span>
                  <button
                    type="button"
                    className="world-play-btn"
                    onClick={() => onSelectScene(selectedEntry.scene.id)}
                  >
                    <Play size={14} fill="currentColor" />
                    <span>
                      {selectedEntry.stats.colored === 0
                        ? 'Start coloring'
                        : selectedEntry.stats.percent === 100
                          ? 'Admire & edit'
                          : 'Continue'}
                    </span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <div
                className={`world-detail-thumb locked-thumb ${selectedState}`}
                style={
                  selectedState === 'frontier'
                    ? {
                        background: `radial-gradient(circle at 50% 48%, color-mix(in srgb, ${selectedEntry.progress.lighting.backdropColor} 65%, #3c3460 35%) 0%, #090b14 90%)`,
                      }
                    : undefined
                }
              >
                {selectedState === 'frontier' && selectedSnapshot && (
                  <img
                    src={selectedSnapshot}
                    alt=""
                    className="scene-card-snapshot detail-obscured"
                  />
                )}
                <div className="detail-lock-overlay">
                  <div className="detail-lock-medallion">
                    {selectedState === 'frontier' ? (
                      <Lock size={22} strokeWidth={2.2} />
                    ) : (
                      <Sparkles size={22} strokeWidth={2} />
                    )}
                  </div>
                </div>
              </div>

              <div className="world-detail-body">
                <div className="scene-card-title-row">
                  <h2>Mystery Scene</h2>
                  <span className="percent-badge locked-badge">Locked</span>
                </div>
                <p className="world-unlock-hint">{unlockHint}</p>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
