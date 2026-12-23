import { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

interface ColorPickerPopoverProps {
  color: string;
  onChange: (hex: string) => void;
  onClose: () => void;
  title?: string;
  inline?: boolean;
}

interface HSV {
  h: number; // 0..360
  s: number; // 0..1
  v: number; // 0..1
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function hexToHsv(hex: string): HSV {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return { h: 20, s: 0.6, v: 0.85 };
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }

  const s = max === 0 ? 0 : d / max;
  const v = max;
  return { h, s, v };
}

function hsvToHex({ h, s, v }: HSV): string {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;

  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  const toHex = (val: number) =>
    Math.round(clamp(val + m, 0, 1) * 255)
      .toString(16)
      .padStart(2, '0');

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function ColorPickerPopover({
  color,
  onChange,
  onClose,
  title = 'Custom Color',
  inline = false,
}: ColorPickerPopoverProps) {
  const [hsv, setHsv] = useState<HSV>(() => hexToHsv(color));
  const [hexInput, setHexInput] = useState<string>(color.toUpperCase());
  const svRef = useRef<HTMLDivElement | null>(null);
  const hueRef = useRef<HTMLDivElement | null>(null);

  // Sync external color changes (e.g. tapping a swatch or another object)
  useEffect(() => {
    const currentHex = hsvToHex(hsv).toLowerCase();
    if (color.toLowerCase() !== currentHex) {
      setHsv(hexToHsv(color));
    }
    setHexInput(color.toUpperCase());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [color]);

  const emitHsv = useCallback(
    (next: HSV) => {
      setHsv(next);
      const hex = hsvToHex(next);
      setHexInput(hex.toUpperCase());
      onChange(hex);
    },
    [onChange]
  );

  const updateSvFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      const el = svRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const s = clamp((clientX - rect.left) / rect.width, 0, 1);
      const v = clamp(1 - (clientY - rect.top) / rect.height, 0, 1);
      emitHsv({ ...hsv, s, v });
    },
    [hsv, emitHsv]
  );

  const updateHueFromPointer = useCallback(
    (clientX: number) => {
      const el = hueRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const h = clamp((clientX - rect.left) / rect.width, 0, 1) * 359.9;
      emitHsv({ ...hsv, h });
    },
    [hsv, emitHsv]
  );

  const handleHexChange = (val: string) => {
    const formatted = val.startsWith('#') ? val : `#${val}`;
    setHexInput(formatted.toUpperCase());
    if (/^#[0-9A-Fa-f]{6}$/.test(formatted)) {
      const next = hexToHsv(formatted);
      setHsv(next);
      onChange(formatted.toLowerCase());
    }
  };

  const pureHueHex = hsvToHex({ h: hsv.h, s: 1, v: 1 });
  const currentHex = hsvToHex(hsv);

  return (
    <div
      className={inline ? 'color-picker-inline' : 'color-picker-popover'}
      role="dialog"
      aria-label={title}
    >
      <div className="picker-header">
        <span className="picker-title">{title}</span>
        <div className="picker-header-controls">
          <span className="picker-preview" style={{ backgroundColor: currentHex }} />
          <input
            type="text"
            className="picker-hex-input"
            value={hexInput}
            maxLength={7}
            onChange={(e) => handleHexChange(e.target.value)}
            aria-label="Hex color code"
          />
          <button type="button" className="icon-btn subtle picker-close-btn" onClick={onClose} aria-label="Close color picker">
            <X size={14} />
          </button>
        </div>
      </div>

      {/* 2D Saturation / Brightness Gradient Chart */}
      <div
        ref={svRef}
        className="sv-chart"
        style={{ backgroundColor: pureHueHex }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          updateSvFromPointer(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 0 && e.pressure === 0) return;
          updateSvFromPointer(e.clientX, e.clientY);
        }}
      >
        <div className="sv-white-grad" />
        <div className="sv-black-grad" />
        <div
          className="sv-thumb"
          style={{
            left: `${hsv.s * 100}%`,
            top: `${(1 - hsv.v) * 100}%`,
            backgroundColor: currentHex,
          }}
        />
      </div>

      {/* Rainbow Hue Slider */}
      <div
        ref={hueRef}
        className="hue-slider"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          updateHueFromPointer(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 0 && e.pressure === 0) return;
          updateHueFromPointer(e.clientX);
        }}
      >
        <div
          className="hue-thumb"
          style={{
            left: `${(hsv.h / 360) * 100}%`,
            backgroundColor: pureHueHex,
          }}
        />
      </div>
    </div>
  );
}
