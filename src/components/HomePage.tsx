import { useEffect, useMemo, useState } from 'react';
import { SCENES } from '../scenes';
import { renderSceneSnapshots } from '../scenes/renderSnapshot';
import { getCompletionStats, loadSceneProgress } from '../storage';

interface HomePageProps {
  onSelectScene: (sceneId: string) => void;
}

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

  useEffect(() => {
    let cancelled = false;
    const missing = sceneStats.filter(({ scene, progress }) => {
      const hit = snapshotCache.get(scene.id);
      return !hit || hit.updatedAt !== progress.updatedAt;
    });

    if (missing.length === 0) return;

    // Render in small batches so the UI stays responsive across 23+ scenes
    const BATCH_SIZE = 4;
    let idx = 0;
    let timerId: number | null = null;

    const runBatch = () => {
      if (cancelled || idx >= missing.length) return;
      const slice = missing.slice(idx, idx + BATCH_SIZE);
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
        if (idx < missing.length) {
          timerId = window.setTimeout(runBatch, 16);
        }
      }
    };

    timerId = window.setTimeout(runBatch, 0);
    return () => {
      cancelled = true;
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [sceneStats]);

  const totalObjects = sceneStats.reduce((sum, s) => sum + s.stats.total, 0);
  const totalColored = sceneStats.reduce((sum, s) => sum + s.stats.colored, 0);
  const overallPercent = totalObjects === 0 ? 0 : Math.round((totalColored / totalObjects) * 100);

  return (
    <div className="home-page">
      <header className="home-header-b">
        <div className="home-b-title-row">
          <img src="/icon.svg" alt="" className="home-app-icon sm" />
          <h1>CozyColoring3D</h1>
        </div>
        <div className="home-b-progress">
          <div className="home-b-track">
            <div className="home-b-fill" style={{ width: `${overallPercent}%` }} />
          </div>
          <span className="home-b-pct">{overallPercent}% colored</span>
        </div>
      </header>

      <main className="home-grid">
        {sceneStats.map(({ scene, progress, stats }) => {
          const snapshotUrl = snapshots[scene.id];
          const backdrop = progress.lighting.backdropColor;
          return (
            <button
              key={scene.id}
              type="button"
              className="scene-card"
              onClick={() => onSelectScene(scene.id)}
            >
              <div
                className="scene-card-thumb"
                style={{
                  background: `radial-gradient(circle at 50% 48%, color-mix(in srgb, ${backdrop} 68%, #3c3460 32%) 0%, ${backdrop} 72%, #090b14 100%)`,
                }}
              >
                {snapshotUrl ? (
                  <img
                    src={snapshotUrl}
                    alt={`${scene.name} 3D preview`}
                    className="scene-card-snapshot"
                  />
                ) : (
                  <div className="snapshot-placeholder" />
                )}
              </div>

              <div className="scene-card-body">
                <div className="scene-card-title-row">
                  <h2>{scene.name}</h2>
                  <span className={`percent-badge ${stats.percent === 100 ? 'complete' : ''}`}>
                    {stats.percent}%
                  </span>
                </div>

                <div className="progress-track" aria-label={`${stats.percent}% colored`}>
                  <div className="progress-fill" style={{ width: `${stats.percent}%` }} />
                </div>

                <div className="scene-card-footer">
                  <span className="object-count">
                    {stats.colored} / {stats.total} colored
                  </span>
                  <span className="card-cta">
                    {stats.colored === 0 ? 'Start coloring' : stats.percent === 100 ? 'Admire & edit' : 'Continue'}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </main>
    </div>
  );
}
