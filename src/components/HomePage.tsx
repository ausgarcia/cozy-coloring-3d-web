import { useEffect, useMemo, useState } from 'react';
import { Palette, Sparkles } from 'lucide-react';
import { SCENES } from '../scenes';
import { renderSceneSnapshots } from '../scenes/renderSnapshot';
import { getCompletionStats, loadSceneProgress } from '../storage';
import { UI_THEMES, type UiThemeId } from '../themes';

interface HomePageProps {
  onSelectScene: (sceneId: string) => void;
  uiTheme: UiThemeId;
  onChangeTheme: (theme: UiThemeId) => void;
}

export function HomePage({ onSelectScene, uiTheme, onChangeTheme }: HomePageProps) {
  const sceneStats = useMemo(
    () =>
      SCENES.map((scene) => {
        const progress = loadSceneProgress(scene);
        const stats = getCompletionStats(scene, progress.colors);
        return { scene, progress, stats };
      }),
    []
  );

  const [snapshots, setSnapshots] = useState<Record<string, string>>({});

  useEffect(() => {
    const rendered = renderSceneSnapshots(
      sceneStats.map(({ scene, progress }) => ({
        sceneDef: scene,
        colors: progress.colors,
        lighting: progress.lighting,
      }))
    );
    setSnapshots(rendered);
  }, [sceneStats]);

  const totalObjects = sceneStats.reduce((sum, s) => sum + s.stats.total, 0);
  const totalColored = sceneStats.reduce((sum, s) => sum + s.stats.colored, 0);
  const overallPercent = totalObjects === 0 ? 0 : Math.round((totalColored / totalObjects) * 100);

  return (
    <div className="home-page">
      <header className="home-header">
        <div className="home-brand">
          <div className="home-logo">
            <Palette size={22} />
          </div>
          <div>
            <h1>CozyColoring3D</h1>
            <p className="home-tagline">Tap objects to paint, and sculpt the room&apos;s light.</p>
          </div>
        </div>

        <div className="overall-pill" title="Overall coloring progress across all scenes">
          <Sparkles size={15} />
          <span>{overallPercent}% colored overall</span>
        </div>
      </header>

      <div className="theme-bar" role="radiogroup" aria-label="UI Style">
        {UI_THEMES.map((t) => (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={uiTheme === t.id}
            className={`theme-chip ${uiTheme === t.id ? 'active' : ''}`}
            onClick={() => onChangeTheme(t.id)}
          >
            <span
              className="theme-chip-dot"
              style={{ background: `linear-gradient(135deg, ${t.swatch[0]}, ${t.swatch[1]})` }}
            />
            <span>{t.name}</span>
          </button>
        ))}
      </div>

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
                  <div>
                    <h2>{scene.name}</h2>
                    <span className="scene-card-subtitle">{scene.subtitle}</span>
                  </div>
                  <span className={`percent-badge ${stats.percent === 100 ? 'complete' : ''}`}>
                    {stats.percent}%
                  </span>
                </div>

                <p className="scene-card-desc">{scene.description}</p>

                <div className="progress-track" aria-label={`${stats.percent}% colored`}>
                  <div className="progress-fill" style={{ width: `${stats.percent}%` }} />
                </div>

                <div className="scene-card-footer">
                  <span className="object-count">
                    {stats.colored} / {stats.total} objects colored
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
