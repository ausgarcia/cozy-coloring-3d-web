import { useState } from 'react';
import { Lamp, RotateCcw, Sun, Sunset, X } from 'lucide-react';
import { LIGHTING_PRESETS } from '../data/palettes';
import type { LightingSettings } from '../types';
import { ColorPickerPopover } from './ColorPickerPopover';

interface LightingDrawerProps {
  open: boolean;
  lighting: LightingSettings;
  defaultLighting: LightingSettings;
  onChange: (next: LightingSettings) => void;
  onClose: () => void;
}

type LightColorField = 'ambientColor' | 'sunColor' | 'accentColor' | 'backdropColor';

export function LightingDrawer({
  open,
  lighting,
  defaultLighting,
  onChange,
  onClose,
}: LightingDrawerProps) {
  const [openPicker, setOpenPicker] = useState<LightColorField | null>(null);

  if (!open) return null;

  const update = <K extends keyof LightingSettings>(key: K, value: LightingSettings[K]) => {
    onChange({ ...lighting, [key]: value });
  };

  const togglePicker = (field: LightColorField) => {
    setOpenPicker((curr) => (curr === field ? null : field));
  };

  return (
    <aside className="lighting-drawer" aria-label="Scene lighting controls">
      <div className="drawer-header">
        <div className="drawer-title">
          <Sun size={18} />
          <h3>Lighting Studio</h3>
        </div>
        <div className="drawer-header-actions">
          <button
            type="button"
            className="icon-btn subtle"
            onClick={() => onChange({ ...defaultLighting })}
            title="Reset scene lighting"
          >
            <RotateCcw size={15} />
          </button>
          <button type="button" className="icon-btn subtle" onClick={onClose} title="Close lighting panel">
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="drawer-scroll">
        <section className="light-section">
          <span className="section-label">Mood Presets</span>
          <div className="preset-grid">
            {LIGHTING_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className="preset-chip"
                onClick={() => onChange({ ...preset.lighting })}
              >
                <span
                  className="preset-dot"
                  style={{
                    background: `linear-gradient(135deg, ${preset.lighting.sunColor}, ${preset.lighting.ambientColor})`,
                  }}
                />
                {preset.name}
              </button>
            ))}
          </div>
        </section>

        <section className="light-section">
          <div className="section-header-row">
            <span className="section-label">
              <Sunset size={14} /> Ambient Light
            </span>
            <button
              type="button"
              className={`color-pill ${openPicker === 'ambientColor' ? 'active' : ''}`}
              onClick={() => togglePicker('ambientColor')}
              aria-label="Pick ambient light color"
            >
              <span className="color-pill-dot" style={{ backgroundColor: lighting.ambientColor }} />
              <span>{lighting.ambientColor.toUpperCase()}</span>
            </button>
          </div>
          {openPicker === 'ambientColor' && (
            <ColorPickerPopover
              inline
              title="Ambient Light Color"
              color={lighting.ambientColor}
              onChange={(hex) => update('ambientColor', hex)}
              onClose={() => setOpenPicker(null)}
            />
          )}
          <label className="slider-row">
            <span>Intensity</span>
            <input
              type="range"
              min={0}
              max={2}
              step={0.05}
              value={lighting.ambientIntensity}
              onChange={(e) => update('ambientIntensity', Number(e.target.value))}
            />
            <span className="slider-val">{lighting.ambientIntensity.toFixed(2)}</span>
          </label>
        </section>

        <section className="light-section">
          <div className="section-header-row">
            <span className="section-label">
              <Sun size={14} /> Sun / Key Light
            </span>
            <button
              type="button"
              className={`color-pill ${openPicker === 'sunColor' ? 'active' : ''}`}
              onClick={() => togglePicker('sunColor')}
              aria-label="Pick sun light color"
            >
              <span className="color-pill-dot" style={{ backgroundColor: lighting.sunColor }} />
              <span>{lighting.sunColor.toUpperCase()}</span>
            </button>
          </div>
          {openPicker === 'sunColor' && (
            <ColorPickerPopover
              inline
              title="Sun / Key Light Color"
              color={lighting.sunColor}
              onChange={(hex) => update('sunColor', hex)}
              onClose={() => setOpenPicker(null)}
            />
          )}
          <label className="slider-row">
            <span>Intensity</span>
            <input
              type="range"
              min={0}
              max={2.6}
              step={0.05}
              value={lighting.sunIntensity}
              onChange={(e) => update('sunIntensity', Number(e.target.value))}
            />
            <span className="slider-val">{lighting.sunIntensity.toFixed(2)}</span>
          </label>
          <label className="slider-row">
            <span>Direction</span>
            <input
              type="range"
              min={0}
              max={360}
              step={1}
              value={lighting.sunAzimuth}
              onChange={(e) => update('sunAzimuth', Number(e.target.value))}
            />
            <span className="slider-val">{lighting.sunAzimuth}°</span>
          </label>
          <label className="slider-row">
            <span>Height</span>
            <input
              type="range"
              min={15}
              max={80}
              step={1}
              value={lighting.sunElevation}
              onChange={(e) => update('sunElevation', Number(e.target.value))}
            />
            <span className="slider-val">{lighting.sunElevation}°</span>
          </label>
        </section>

        <section className="light-section">
          <div className="section-header-row">
            <span className="section-label">
              <Lamp size={14} /> Room Lamp Light
            </span>
            <div className="inline-controls">
              <button
                type="button"
                className={`toggle-pill ${lighting.accentEnabled ? 'on' : ''}`}
                onClick={() => update('accentEnabled', !lighting.accentEnabled)}
              >
                {lighting.accentEnabled ? 'On' : 'Off'}
              </button>
              <button
                type="button"
                className={`color-pill ${openPicker === 'accentColor' ? 'active' : ''}`}
                onClick={() => togglePicker('accentColor')}
                aria-label="Pick room lamp light color"
              >
                <span className="color-pill-dot" style={{ backgroundColor: lighting.accentColor }} />
                <span>{lighting.accentColor.toUpperCase()}</span>
              </button>
            </div>
          </div>
          {openPicker === 'accentColor' && (
            <ColorPickerPopover
              inline
              title="Room Lamp Color"
              color={lighting.accentColor}
              onChange={(hex) => update('accentColor', hex)}
              onClose={() => setOpenPicker(null)}
            />
          )}
          <label className="slider-row">
            <span>Glow</span>
            <input
              type="range"
              min={0}
              max={6}
              step={0.1}
              disabled={!lighting.accentEnabled}
              value={lighting.accentIntensity}
              onChange={(e) => update('accentIntensity', Number(e.target.value))}
            />
            <span className="slider-val">{lighting.accentIntensity.toFixed(1)}</span>
          </label>
        </section>

        <section className="light-section">
          <div className="section-header-row">
            <span className="section-label">Backdrop Color</span>
            <button
              type="button"
              className={`color-pill ${openPicker === 'backdropColor' ? 'active' : ''}`}
              onClick={() => togglePicker('backdropColor')}
              aria-label="Pick backdrop color"
            >
              <span className="color-pill-dot" style={{ backgroundColor: lighting.backdropColor }} />
              <span>{lighting.backdropColor.toUpperCase()}</span>
            </button>
          </div>
          {openPicker === 'backdropColor' && (
            <ColorPickerPopover
              inline
              title="Backdrop Color"
              color={lighting.backdropColor}
              onChange={(hex) => update('backdropColor', hex)}
              onClose={() => setOpenPicker(null)}
            />
          )}
        </section>
      </div>
    </aside>
  );
}
