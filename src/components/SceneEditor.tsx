import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Compass,
  Eraser,
  Paintbrush,
  Redo2,
  RotateCcw,
  Sun,
  Undo2,
} from 'lucide-react';
import { COLOR_PALETTES } from '../data/palettes';
import { getCompletionStats, loadSceneProgress, saveSceneProgress } from '../storage';
import type { LightingSettings, SceneDefinition } from '../types';
import { ColorPickerPopover } from './ColorPickerPopover';
import { LightingDrawer } from './LightingDrawer';
import { ThreeViewport } from './ThreeViewport';

interface SceneEditorProps {
  scene: SceneDefinition;
  onBack: () => void;
}

export function SceneEditor({ scene, onBack }: SceneEditorProps) {
  const initial = useMemo(() => loadSceneProgress(scene), [scene]);

  const [colors, setColors] = useState<Record<string, string>>(initial.colors);
  const [lighting, setLighting] = useState<LightingSettings>(initial.lighting);
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>(null);
  const [activeColor, setActiveColor] = useState<string>(COLOR_PALETTES[0].colors[5]);
  const [activePaletteId, setActivePaletteId] = useState<string>(COLOR_PALETTES[0].id);
  const [paintMode, setPaintMode] = useState<boolean>(false);
  const [lightingOpen, setLightingOpen] = useState<boolean>(false);
  const [customPickerOpen, setCustomPickerOpen] = useState<boolean>(false);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);

  // Undo / Redo stacks for object colors
  const [history, setHistory] = useState<Record<string, string>[]>([initial.colors]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);

  // Persist changes to localStorage
  useEffect(() => {
    saveSceneProgress(scene.id, colors, lighting);
  }, [scene.id, colors, lighting]);

  const commitColors = useCallback(
    (nextColors: Record<string, string>) => {
      setColors(nextColors);
      setHistory((prev) => {
        const sliced = prev.slice(0, historyIndex + 1);
        return [...sliced, nextColors].slice(-40);
      });
      setHistoryIndex((prev) => Math.min(prev + 1, 39));
    },
    [historyIndex]
  );

  const applyColorToObject = useCallback(
    (objectId: string, hex: string) => {
      if (colors[objectId] === hex) return;
      commitColors({ ...colors, [objectId]: hex });
    },
    [colors, commitColors]
  );

  const handleTapObject = useCallback(
    (objectId: string | null) => {
      setSelectedObjectId(objectId);
      if (!objectId) return;

      if (paintMode) {
        applyColorToObject(objectId, activeColor);
      } else if (colors[objectId]) {
        setActiveColor(colors[objectId]);
      }
    },
    [paintMode, activeColor, colors, applyColorToObject]
  );

  const handlePickColor = useCallback(
    (hex: string) => {
      setActiveColor(hex);
      if (selectedObjectId) {
        applyColorToObject(selectedObjectId, hex);
      }
    },
    [selectedObjectId, applyColorToObject]
  );

  const handleUncolorSelected = useCallback(() => {
    if (!selectedObjectId || !colors[selectedObjectId]) return;
    const next = { ...colors };
    delete next[selectedObjectId];
    commitColors(next);
  }, [selectedObjectId, colors, commitColors]);

  const handleResetSceneColors = useCallback(() => {
    if (Object.keys(colors).length === 0) return;
    commitColors({});
    setSelectedObjectId(null);
  }, [colors, commitColors]);

  const handleUndo = useCallback(() => {
    if (historyIndex <= 0) return;
    const nextIdx = historyIndex - 1;
    setHistoryIndex(nextIdx);
    setColors(history[nextIdx]);
  }, [history, historyIndex]);

  const handleRedo = useCallback(() => {
    if (historyIndex >= history.length - 1) return;
    const nextIdx = historyIndex + 1;
    setHistoryIndex(nextIdx);
    setColors(history[nextIdx]);
  }, [history, historyIndex]);

  const stats = useMemo(() => getCompletionStats(scene, colors), [scene, colors]);
  const selectedMeta = useMemo(
    () => scene.objects.find((o) => o.id === selectedObjectId) ?? null,
    [scene.objects, selectedObjectId]
  );
  const activePalette = useMemo(
    () => COLOR_PALETTES.find((p) => p.id === activePaletteId) ?? COLOR_PALETTES[0],
    [activePaletteId]
  );

  return (
    <div
      className="editor-page"
      style={{
        background: `radial-gradient(circle at 50% 42%, color-mix(in srgb, ${lighting.backdropColor} 72%, #3a325c 28%) 0%, ${lighting.backdropColor} 68%, #070810 100%)`,
      }}
    >
      <ThreeViewport
        sceneDef={scene}
        colors={colors}
        lighting={lighting}
        selectedObjectId={selectedObjectId}
        resetViewNonce={resetViewNonce}
        onTapObject={handleTapObject}
      />

      {/* Top Floating HUD */}
      <header className="editor-topbar">
        <div className="topbar-left">
          <button type="button" className="pill-btn" onClick={onBack} aria-label="Back to scenes">
            <ArrowLeft size={16} />
            <span className="hide-xs">Scenes</span>
          </button>

          <div className="scene-status-pill">
            <span className="scene-status-name">{scene.name}</span>
            <span className={`scene-status-pct ${stats.percent === 100 ? 'complete' : ''}`}>
              {stats.percent}%
            </span>
          </div>
        </div>

        <div className="topbar-right">
          <button
            type="button"
            className="icon-btn"
            onClick={handleUndo}
            disabled={historyIndex <= 0}
            title="Undo"
            aria-label="Undo"
          >
            <Undo2 size={16} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1}
            title="Redo"
            aria-label="Redo"
          >
            <Redo2 size={16} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setResetViewNonce((n) => n + 1)}
            title="Reset isometric view"
            aria-label="Reset isometric view"
          >
            <Compass size={16} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={handleResetSceneColors}
            disabled={Object.keys(colors).length === 0}
            title="Clear all colors in this scene"
            aria-label="Clear all colors"
          >
            <RotateCcw size={16} />
          </button>
          <button
            type="button"
            className={`pill-btn ${lightingOpen ? 'active' : ''}`}
            onClick={() => setLightingOpen((v) => !v)}
          >
            <Sun size={16} />
            <span>Lights</span>
          </button>
        </div>
      </header>

      {/* Customizable Lighting Drawer */}
      <LightingDrawer
        open={lightingOpen}
        lighting={lighting}
        defaultLighting={scene.defaultLighting}
        onChange={setLighting}
        onClose={() => setLightingOpen(false)}
      />

      {/* Bottom Color Picker Dock */}
      <footer className="color-dock">
        {customPickerOpen && (
          <ColorPickerPopover
            color={activeColor}
            onChange={handlePickColor}
            onClose={() => setCustomPickerOpen(false)}
          />
        )}

        <div className="dock-top-row">
          <div className="selection-info">
            {selectedMeta ? (
              <>
                <span
                  className="selection-dot"
                  style={{ backgroundColor: colors[selectedMeta.id] ?? selectedMeta.defaultClayColor }}
                />
                <span className="selection-label">{selectedMeta.label}</span>
                <span className="selection-cat">{selectedMeta.category}</span>
              </>
            ) : (
              <span className="selection-hint">
                {paintMode
                  ? 'Paint mode on — tap any object to apply this color'
                  : 'Tap any object to select it, then pick a color'}
              </span>
            )}
          </div>

          <div className="dock-actions">
            {selectedMeta && colors[selectedMeta.id] && (
              <button
                type="button"
                className="chip-btn"
                onClick={handleUncolorSelected}
                title="Reset object back to unpainted clay"
              >
                <Eraser size={14} />
                <span>Clay</span>
              </button>
            )}
            <button
              type="button"
              className={`chip-btn ${paintMode ? 'active' : ''}`}
              onClick={() => setPaintMode((v) => !v)}
              title="Tap-to-paint mode: tapping any object immediately colors it"
            >
              <Paintbrush size={14} />
              <span>{paintMode ? 'Painting' : 'Brush'}</span>
            </button>
          </div>
        </div>

        <div className="palette-tabs" role="tablist" aria-label="Color palettes">
          {COLOR_PALETTES.map((pal) => (
            <button
              key={pal.id}
              type="button"
              role="tab"
              aria-selected={pal.id === activePaletteId}
              className={`palette-tab ${pal.id === activePaletteId ? 'active' : ''}`}
              onClick={() => setActivePaletteId(pal.id)}
            >
              {pal.name}
            </button>
          ))}
        </div>

        <div className="swatch-row">
          <button
            type="button"
            className={`custom-color-trigger ${customPickerOpen ? 'active' : ''}`}
            onClick={() => setCustomPickerOpen((v) => !v)}
            title="Open custom gradient color picker"
          >
            <span className="custom-swatch" style={{ backgroundColor: activeColor }} />
            <span className="custom-label">Custom</span>
          </button>

          <div className="swatches-scroll">
            {activePalette.colors.map((hex) => {
              const isSelected = activeColor.toLowerCase() === hex.toLowerCase();
              return (
                <button
                  key={hex}
                  type="button"
                  className={`swatch-btn ${isSelected ? 'selected' : ''}`}
                  style={{ backgroundColor: hex }}
                  onClick={() => handlePickColor(hex)}
                  aria-label={`Set color ${hex}`}
                  title={hex}
                />
              );
            })}
          </div>
        </div>
      </footer>
    </div>
  );
}
