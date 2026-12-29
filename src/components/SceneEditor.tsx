import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Compass,
  Eraser,
  Lamp,
  Paintbrush,
  Palette,
  Redo2,
  RotateCcw,
  Share2,
  Sparkles,
  Sun,
  Sunset,
  Undo2,
  X,
} from 'lucide-react';
import { COLOR_PALETTES, LIGHT_COLOR_PALETTES, LIGHTING_PRESETS } from '../data/palettes';
import { SCENES } from '../scenes';
import {
  getCompletionStats,
  hasAnySavedCustomLighting,
  loadLightingTipState,
  loadRecentColors,
  loadSceneProgress,
  markLightingCustomized,
  markLightingTipShown,
  saveRecentColors,
  saveSceneProgress,
} from '../storage';
import type { ColorPalette, LightingSettings, SceneDefinition } from '../types';
import { ColorPickerPopover } from './ColorPickerPopover';
import { ConfettiBurst } from './ConfettiBurst';
import { ShareModal } from './ShareModal';
import { ThreeViewport, type ShareAngle, type ThreeViewportHandle } from './ThreeViewport';

interface SceneEditorProps {
  scene: SceneDefinition;
  onBack: () => void;
}

type DockMode = 'objects' | 'lights';
type LightTarget = 'ambient' | 'sun' | 'lamp' | 'space';
type ConfirmResetKind = 'colors' | 'lights' | null;

function getInitialConfirmKind(): ConfirmResetKind {
  try {
    const p = new URLSearchParams(window.location.search).get('confirm');
    if (p === 'colors' || p === 'lights') return p;
  } catch {
    // ignore
  }
  return null;
}

const LIGHT_TARGET_COLOR_KEY: Record<
  LightTarget,
  'ambientColor' | 'sunColor' | 'accentColor' | 'backdropColor'
> = {
  ambient: 'ambientColor',
  sun: 'sunColor',
  lamp: 'accentColor',
  space: 'backdropColor',
};

const LIGHT_TARGET_META: { id: LightTarget; label: string }[] = [
  { id: 'ambient', label: 'Ambient' },
  { id: 'sun', label: 'Sun' },
  { id: 'lamp', label: 'Lamp' },
  { id: 'space', label: 'Space' },
];

function getInitialDockMode(): DockMode {
  try {
    const p = new URLSearchParams(window.location.search).get('dock');
    if (p === 'lights') return 'lights';
  } catch {
    // ignore
  }
  return 'objects';
}

function getInitialLightPalette(): string {
  try {
    const p = new URLSearchParams(window.location.search).get('lightPalette');
    if (p && LIGHT_COLOR_PALETTES.some((pal) => pal.id === p)) return p;
  } catch {
    // ignore
  }
  return LIGHT_COLOR_PALETTES[0].id;
}

function getInitialCelebrate(): boolean {
  try {
    return new URLSearchParams(window.location.search).get('celebrate') === '1';
  } catch {
    return false;
  }
}

function getInitialObjectPalette(): string {
  try {
    const p = new URLSearchParams(window.location.search).get('palette');
    if (p === 'recent' || (p && COLOR_PALETTES.some((pal) => pal.id === p))) return p;
  } catch {
    // ignore
  }
  return COLOR_PALETTES[0].id;
}

function getInitialCustomOpen(): boolean {
  try {
    return new URLSearchParams(window.location.search).get('custom') === '1';
  } catch {
    return false;
  }
}

function getInitialShareOpen(): boolean {
  try {
    return new URLSearchParams(window.location.search).get('share') === '1';
  } catch {
    return false;
  }
}

function getInitialLightingTipOpen(): boolean {
  try {
    return new URLSearchParams(window.location.search).get('lightingTip') === '1';
  } catch {
    return false;
  }
}

const EARLY_LEVEL_COUNT = 5;

export function SceneEditor({ scene, onBack }: SceneEditorProps) {
  const initial = useMemo(() => loadSceneProgress(scene), [scene]);

  const [colors, setColors] = useState<Record<string, string>>(initial.colors);
  const [lighting, setLighting] = useState<LightingSettings>(initial.lighting);
  const [dockMode, setDockMode] = useState<DockMode>(getInitialDockMode);
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>(null);
  const [activeColor, setActiveColor] = useState<string>(COLOR_PALETTES[0].colors[5]);
  const [activePaletteId, setActivePaletteId] = useState<string>(getInitialObjectPalette);
  const [recentColors, setRecentColors] = useState<string[]>(() => loadRecentColors());
  const [activeLightTarget, setActiveLightTarget] = useState<LightTarget>('sun');
  const [activeLightPaletteId, setActiveLightPaletteId] = useState<string>(getInitialLightPalette);
  const [paintMode, setPaintMode] = useState<boolean>(false);
  const [customPickerOpen, setCustomPickerOpen] = useState<boolean>(getInitialCustomOpen);
  const [confirmReset, setConfirmReset] = useState<ConfirmResetKind>(getInitialConfirmKind);
  const [celebrating, setCelebrating] = useState<boolean>(getInitialCelebrate);
  const [shareOpen, setShareOpen] = useState<boolean>(getInitialShareOpen);
  const [lightingTipOpen, setLightingTipOpen] = useState<boolean>(getInitialLightingTipOpen);
  const [resetViewNonce, setResetViewNonce] = useState<number>(0);

  const viewportRef = useRef<ThreeViewportHandle | null>(null);

  // Undo / Redo stacks for object colors
  const [history, setHistory] = useState<Record<string, string>[]>([initial.colors]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);

  // Persist changes to native storage + localStorage
  useEffect(() => {
    saveSceneProgress(scene.id, colors, lighting);
  }, [scene.id, colors, lighting]);

  const updateLighting = useCallback(
    <K extends keyof LightingSettings>(key: K, value: LightingSettings[K]) => {
      markLightingCustomized();
      setLightingTipOpen(false);
      setLighting((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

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

  const pendingRecentRef = useRef<{ objectId: string; color: string } | null>(null);

  const pushRecentColor = useCallback((hex: string) => {
    const normalized = hex.toUpperCase();
    setRecentColors((prev) => {
      const next = [normalized, ...prev.filter((c) => c.toUpperCase() !== normalized)].slice(0, 10);
      saveRecentColors(next);
      return next;
    });
  }, []);

  const flushPendingRecent = useCallback(() => {
    const pending = pendingRecentRef.current;
    if (!pending) return;
    pendingRecentRef.current = null;
    pushRecentColor(pending.color);
  }, [pushRecentColor]);

  useEffect(() => {
    return () => {
      flushPendingRecent();
    };
  }, [flushPendingRecent]);

  const handleTapObject = useCallback(
    (objectId: string | null) => {
      if (pendingRecentRef.current && pendingRecentRef.current.objectId !== objectId) {
        flushPendingRecent();
      }
      setSelectedObjectId(objectId);
      if (!objectId) return;
      setDockMode('objects');

      if (paintMode) {
        applyColorToObject(objectId, activeColor);
        pushRecentColor(activeColor);
      } else if (colors[objectId]) {
        setActiveColor(colors[objectId]);
      }
    },
    [paintMode, activeColor, colors, applyColorToObject, flushPendingRecent, pushRecentColor]
  );

  const handlePickObjectColor = useCallback(
    (hex: string) => {
      setActiveColor(hex);
      if (selectedObjectId) {
        applyColorToObject(selectedObjectId, hex);
        pendingRecentRef.current = { objectId: selectedObjectId, color: hex };
      }
    },
    [selectedObjectId, applyColorToObject]
  );

  const handlePickLightColor = useCallback(
    (hex: string) => {
      const key = LIGHT_TARGET_COLOR_KEY[activeLightTarget];
      updateLighting(key, hex);
    },
    [activeLightTarget, updateLighting]
  );

  const handleUncolorSelected = useCallback(() => {
    if (!selectedObjectId || !colors[selectedObjectId]) return;
    if (pendingRecentRef.current?.objectId === selectedObjectId) {
      pendingRecentRef.current = null;
    }
    const next = { ...colors };
    delete next[selectedObjectId];
    commitColors(next);
  }, [selectedObjectId, colors, commitColors]);

  const handleResetSceneColors = useCallback(() => {
    if (Object.keys(colors).length === 0) return;
    setConfirmReset('colors');
  }, [colors]);

  const handleConfirmReset = useCallback(() => {
    if (confirmReset === 'colors') {
      commitColors({});
      setSelectedObjectId(null);
    } else if (confirmReset === 'lights') {
      setLighting({ ...scene.defaultLighting });
    }
    setConfirmReset(null);
  }, [confirmReset, commitColors, scene.defaultLighting]);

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
  const prevPercentRef = useRef<number>(stats.percent);

  const isEarlyLevel = useMemo(() => {
    const idx = SCENES.findIndex((s) => s.id === scene.id);
    return idx >= 0 && idx < EARLY_LEVEL_COUNT;
  }, [scene.id]);

  // One-time 80% lighting discovery tooltip on early levels when user hasn't touched lighting yet
  useEffect(() => {
    if (!isEarlyLevel || stats.percent < 80) return;
    const tipState = loadLightingTipState();
    if (tipState.hasCustomizedLighting) return;
    if (hasAnySavedCustomLighting(SCENES)) {
      markLightingCustomized();
      return;
    }
    if (tipState.shownSceneIds.includes(scene.id)) return;
    markLightingTipShown(scene.id);
    setLightingTipOpen(true);
  }, [isEarlyLevel, scene.id, stats.percent]);

  const handleCaptureShareImage = useCallback(
    async (angle: ShareAngle, showCaption: boolean) => {
      return (
        (await viewportRef.current?.captureShareImage({
          angle,
          backdropColor: lighting.backdropColor,
          sceneName: scene.name,
          percent: stats.percent,
          showCaption,
        })) ?? null
      );
    },
    [lighting.backdropColor, scene.name, stats.percent]
  );

  useEffect(() => {
    if (prevPercentRef.current < 100 && stats.percent === 100) {
      setCelebrating(true);
    }
    prevPercentRef.current = stats.percent;
  }, [stats.percent]);

  const handleCelebrationDone = useCallback(() => {
    setCelebrating(false);
  }, []);
  const selectedMeta = useMemo(
    () => scene.objects.find((o) => o.id === selectedObjectId) ?? null,
    [scene.objects, selectedObjectId]
  );
  const objectPalettes: ColorPalette[] = useMemo(
    () => [
      { id: 'recent', name: 'Recent', colors: recentColors },
      ...COLOR_PALETTES,
    ],
    [recentColors]
  );
  const activeObjectPalette = useMemo(
    () => objectPalettes.find((p) => p.id === activePaletteId) ?? objectPalettes[1],
    [objectPalettes, activePaletteId]
  );
  const activeLightPalette = useMemo(
    () =>
      LIGHT_COLOR_PALETTES.find((p) => p.id === activeLightPaletteId) ?? LIGHT_COLOR_PALETTES[0],
    [activeLightPaletteId]
  );

  const currentLightColor = lighting[LIGHT_TARGET_COLOR_KEY[activeLightTarget]];
  const currentDockColor = dockMode === 'objects' ? activeColor : currentLightColor;
  const currentPalettes = dockMode === 'objects' ? objectPalettes : LIGHT_COLOR_PALETTES;
  const currentPalette = dockMode === 'objects' ? activeObjectPalette : activeLightPalette;
  const handleSelectColor = useCallback(
    (hex: string) => {
      if (dockMode === 'objects') {
        handlePickObjectColor(hex);
      } else {
        handlePickLightColor(hex);
      }
    },
    [dockMode, handlePickObjectColor, handlePickLightColor]
  );
  const handleSelectSwatch = handleSelectColor;

  const pickerTitle =
    dockMode === 'objects'
      ? 'Custom Object Color'
      : `${LIGHT_TARGET_META.find((t) => t.id === activeLightTarget)?.label ?? 'Light'} Color`;

  const renderLightIcon = (target: LightTarget) => {
    if (target === 'ambient') return <Sunset size={13} />;
    if (target === 'sun') return <Sun size={13} />;
    if (target === 'lamp') return <Lamp size={13} />;
    return <Sparkles size={13} />;
  };

  return (
    <div
      className="editor-page"
      style={{
        background: `radial-gradient(circle at 50% 42%, color-mix(in srgb, ${lighting.backdropColor} 72%, #3a325c 28%) 0%, ${lighting.backdropColor} 68%, #070810 100%)`,
      }}
    >
      <ThreeViewport
        ref={viewportRef}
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
          <button
            type="button"
            className="pill-btn"
            onClick={() => {
              flushPendingRecent();
              onBack();
            }}
            aria-label="Back to scenes"
          >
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
            onClick={() => {
              flushPendingRecent();
              setShareOpen(true);
            }}
            title="Share or save scene image"
            aria-label="Share scene"
          >
            <Share2 size={16} />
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
        </div>
      </header>

      {/* Full-width top Custom Color Picker so 3D diorama stays clear */}
      {customPickerOpen && (
        <ColorPickerPopover
          title={pickerTitle}
          color={currentDockColor}
          onChange={handleSelectColor}
          onClose={() => {
            flushPendingRecent();
            setCustomPickerOpen(false);
          }}
        />
      )}

      {/* Unified Bottom Coloring & Lighting Dock */}
      <footer className="color-dock">
        {/* One-time 80% lighting discovery tooltip on early levels */}
        {lightingTipOpen && (
          <div className="lighting-tip-card" role="status" aria-live="polite">
            <div className="lighting-tip-head">
              <span className="lighting-tip-icon" aria-hidden="true">
                <Sun size={16} />
              </span>
              <div className="lighting-tip-copy">
                <strong>Try changing the lighting!</strong>
                <p>
                  Shifting the sun, lamp, or mood lighting might change what colors you pick.
                </p>
              </div>
              <button
                type="button"
                className="icon-btn subtle"
                onClick={() => setLightingTipOpen(false)}
                aria-label="Dismiss lighting tip"
              >
                <X size={14} />
              </button>
            </div>
            <div className="lighting-tip-actions">
              <button
                type="button"
                className="chip-btn active"
                onClick={() => {
                  flushPendingRecent();
                  setDockMode('lights');
                  setCustomPickerOpen(false);
                  setLightingTipOpen(false);
                }}
              >
                <Sun size={13} />
                <span>Try Lights</span>
              </button>
              <button
                type="button"
                className="chip-btn"
                onClick={() => setLightingTipOpen(false)}
              >
                <span>Got it</span>
              </button>
            </div>
            <span className="lighting-tip-caret" aria-hidden="true" />
          </div>
        )}

        {/* Mode switch (Objects vs Lights) + contextual actions */}
        <div className="dock-top-row">
          <div className="dock-mode-switch" role="tablist" aria-label="Editor mode">
            <button
              type="button"
              role="tab"
              aria-selected={dockMode === 'objects'}
              className={`mode-pill ${dockMode === 'objects' ? 'active' : ''}`}
              onClick={() => {
                setDockMode('objects');
                setCustomPickerOpen(false);
              }}
            >
              <Palette size={14} />
              <span>Objects</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={dockMode === 'lights'}
              className={`mode-pill ${dockMode === 'lights' ? 'active' : ''}`}
              onClick={() => {
                flushPendingRecent();
                setDockMode('lights');
                setCustomPickerOpen(false);
              }}
            >
              <Sun size={14} />
              <span>Lights</span>
            </button>
          </div>

          <div className="dock-actions">
            {dockMode === 'objects' ? (
              <>
                {selectedMeta && colors[selectedMeta.id] && (
                  <button
                    type="button"
                    className="chip-btn"
                    onClick={handleUncolorSelected}
                    title="Erase color from selected object"
                  >
                    <Eraser size={13} />
                    <span>Erase</span>
                  </button>
                )}
                <button
                  type="button"
                  className={`chip-btn ${paintMode ? 'active' : ''}`}
                  onClick={() => setPaintMode((v) => !v)}
                  title="Tap-to-paint mode: tapping any object immediately colors it"
                >
                  <Paintbrush size={13} />
                  <span>{paintMode ? 'Painting' : 'Brush'}</span>
                </button>
              </>
            ) : (
              <>
                {activeLightTarget === 'lamp' && (
                  <button
                    type="button"
                    className={`chip-btn ${lighting.accentEnabled ? 'active' : ''}`}
                    onClick={() => updateLighting('accentEnabled', !lighting.accentEnabled)}
                  >
                    <span>{lighting.accentEnabled ? 'Lamp On' : 'Lamp Off'}</span>
                  </button>
                )}
                <button
                  type="button"
                  className="chip-btn"
                  onClick={() => setConfirmReset('lights')}
                  title="Reset lighting to scene default"
                >
                  <RotateCcw size={13} />
                  <span>Reset</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Context row: Selected object info OR Light target selector */}
        {dockMode === 'objects' ? (
          <div className="selection-strip">
            {selectedMeta ? (
              <>
                <span
                  className="selection-dot"
                  style={{
                    backgroundColor: colors[selectedMeta.id] ?? selectedMeta.defaultClayColor,
                  }}
                />
                <span className="selection-label">{selectedMeta.label}</span>
                <span className="selection-cat">{selectedMeta.category}</span>
              </>
            ) : (
              <span className="selection-hint">
                {paintMode ? 'Paint mode on — tap objects' : 'Tap an object to color'}
              </span>
            )}
          </div>
        ) : (
          <div className="light-target-grid" role="tablist" aria-label="Light source">
            {LIGHT_TARGET_META.map((target) => {
              const targetColor = lighting[LIGHT_TARGET_COLOR_KEY[target.id]];
              const isSelected = activeLightTarget === target.id;
              return (
                <button
                  key={target.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`light-target-pill ${isSelected ? 'active' : ''}`}
                  onClick={() => setActiveLightTarget(target.id)}
                >
                  <span
                    className="light-target-dot"
                    style={{ backgroundColor: targetColor }}
                  />
                  {renderLightIcon(target.id)}
                  <span>{target.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Palette tabs (5 equal pills, zero horizontal scroll) */}
        <div
          className="palette-tabs"
          role="tablist"
          aria-label={dockMode === 'objects' ? 'Object color palettes' : 'Light color palettes'}
        >
          {currentPalettes.map((pal) => {
            const isSelected = pal.id === currentPalette.id;
            return (
              <button
                key={pal.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`palette-tab ${isSelected ? 'active' : ''}`}
                onClick={() =>
                  dockMode === 'objects'
                    ? setActivePaletteId(pal.id)
                    : setActiveLightPaletteId(pal.id)
                }
              >
                {pal.name}
              </button>
            );
          })}
        </div>

        {/* Shared 6x2 Swatch Grid + Custom HSV Gradient Picker Trigger */}
        <div className="swatch-grid">
          <button
            type="button"
            className={`custom-color-trigger ${customPickerOpen ? 'active' : ''}`}
            onClick={() => setCustomPickerOpen((v) => !v)}
            title="Open custom gradient color picker"
          >
            <span className="custom-swatch" style={{ backgroundColor: currentDockColor }} />
            <span className="custom-label">Custom</span>
          </button>

          {currentPalette.colors.map((hex) => {
            const isSelected = currentDockColor.toLowerCase() === hex.toLowerCase();
            return (
              <button
                key={hex}
                type="button"
                className={`swatch-btn ${isSelected ? 'selected' : ''}`}
                style={{ backgroundColor: hex }}
                onClick={() => handleSelectSwatch(hex)}
                aria-label={`Set color ${hex}`}
                title={hex}
              />
            );
          })}
          {Array.from({ length: Math.max(0, 10 - currentPalette.colors.length) }).map((_, i) => (
            <span key={`empty-${i}`} className="swatch-empty" aria-hidden="true" />
          ))}
        </div>

        {/* Compact lighting sliders / presets when Lights tab is active */}
        {dockMode === 'lights' && (
          <div className="light-tune-bar">
            {activeLightTarget === 'ambient' && (
              <label className="slider-row">
                <span>Bright</span>
                <input
                  type="range"
                  min={0}
                  max={2}
                  step={0.05}
                  value={lighting.ambientIntensity}
                  onChange={(e) => updateLighting('ambientIntensity', Number(e.target.value))}
                />
                <span className="slider-val">{lighting.ambientIntensity.toFixed(2)}</span>
              </label>
            )}

            {activeLightTarget === 'sun' && (
              <div className="sun-sliders-grid">
                <label className="slider-row compact">
                  <span>Bright</span>
                  <input
                    type="range"
                    min={0}
                    max={2.6}
                    step={0.05}
                    value={lighting.sunIntensity}
                    onChange={(e) => updateLighting('sunIntensity', Number(e.target.value))}
                  />
                  <span className="slider-val">{lighting.sunIntensity.toFixed(1)}</span>
                </label>
                <label className="slider-row compact">
                  <span>Angle</span>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    step={1}
                    value={lighting.sunAzimuth}
                    onChange={(e) => updateLighting('sunAzimuth', Number(e.target.value))}
                  />
                  <span className="slider-val">{lighting.sunAzimuth}°</span>
                </label>
              </div>
            )}

            {activeLightTarget === 'lamp' && (
              <label className="slider-row">
                <span>Glow</span>
                <input
                  type="range"
                  min={0}
                  max={6}
                  step={0.1}
                  disabled={!lighting.accentEnabled}
                  value={lighting.accentIntensity}
                  onChange={(e) => updateLighting('accentIntensity', Number(e.target.value))}
                />
                <span className="slider-val">{lighting.accentIntensity.toFixed(1)}</span>
              </label>
            )}

            {activeLightTarget === 'space' && (
              <div className="mood-presets-row" aria-label="Lighting mood presets">
                {LIGHTING_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className="mood-preset-pill"
                    onClick={() => {
                      markLightingCustomized();
                      setLightingTipOpen(false);
                      setLighting({ ...preset.lighting });
                    }}
                    title={preset.name}
                  >
                    <span
                      className="preset-dot"
                      style={{
                        background: `linear-gradient(135deg, ${preset.lighting.sunColor}, ${preset.lighting.ambientColor})`,
                      }}
                    />
                    <span>{preset.name.split(' ')[0]}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </footer>

      <ConfettiBurst active={celebrating} onComplete={handleCelebrationDone} />

      {celebrating && (
        <div className="celebration-toast" role="status" aria-live="polite">
          <Sparkles size={16} />
          <span>{scene.name} — 100% colored!</span>
        </div>
      )}

      {shareOpen && (
        <ShareModal
          sceneId={scene.id}
          sceneName={scene.name}
          percent={stats.percent}
          captureImage={handleCaptureShareImage}
          onClose={() => setShareOpen(false)}
        />
      )}

      {confirmReset && (
        <div
          className="confirm-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-reset-title"
          onClick={() => setConfirmReset(null)}
        >
          <div className="confirm-modal" onClick={(e) => e.stopPropagation()}>
            <h3 id="confirm-reset-title">
              {confirmReset === 'colors' ? 'Clear all colors?' : 'Reset scene lighting?'}
            </h3>
            <p className="confirm-desc">
              {confirmReset === 'colors'
                ? `This will reset every painted object in ${scene.name} back to unpainted clay.`
                : `This will restore the default lighting and backdrop for ${scene.name}.`}
            </p>
            <div className="confirm-actions">
              <button
                type="button"
                className="pill-btn"
                onClick={() => setConfirmReset(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="pill-btn danger"
                onClick={handleConfirmReset}
              >
                {confirmReset === 'colors' ? 'Clear All' : 'Reset Lights'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
