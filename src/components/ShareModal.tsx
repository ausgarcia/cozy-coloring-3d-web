import { useCallback, useEffect, useState } from 'react';
import { Check, Compass, Download, Eye, Share2, Tag, X } from 'lucide-react';
import type { ShareAngle } from './ThreeViewport';

interface ShareModalProps {
  sceneId: string;
  sceneName: string;
  percent: number;
  captureImage: (angle: ShareAngle, showCaption: boolean) => Promise<Blob | null>;
  onClose: () => void;
}

export function ShareModal({
  sceneId,
  sceneName,
  percent,
  captureImage,
  onClose,
}: ShareModalProps) {
  const [angle, setAngle] = useState<ShareAngle>('default');
  const [showCaption, setShowCaption] = useState<boolean>(true);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [busy, setBusy] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let createdUrl: string | null = null;
    setBusy(true);
    setFeedback(null);

    void captureImage(angle, showCaption).then((nextBlob) => {
      if (cancelled) return;
      setBlob(nextBlob);
      if (nextBlob) {
        createdUrl = URL.createObjectURL(nextBlob);
        setPreviewUrl(createdUrl);
      } else {
        setPreviewUrl(null);
      }
      setBusy(false);
    });

    return () => {
      cancelled = true;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [angle, showCaption, captureImage]);

  const filename = `cozy-coloring-${sceneId}-${angle}.png`;

  const triggerDownload = useCallback(
    (targetBlob: Blob) => {
      const url = URL.createObjectURL(targetBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      setFeedback('Saved image!');
    },
    [filename]
  );

  const handleDownload = useCallback(() => {
    if (!blob) return;
    triggerDownload(blob);
  }, [blob, triggerDownload]);

  const handleShare = useCallback(async () => {
    if (!blob) return;
    const file = new File([blob], filename, { type: 'image/png' });
    const shareData: ShareData = {
      title: `${sceneName} — CozyColoring3D`,
      text: `Check out my ${sceneName} diorama (${percent}% colored) in CozyColoring3D!`,
      files: [file],
    };

    try {
      if (typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] })) {
        await navigator.share(shareData);
        setFeedback('Shared!');
        return;
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
    }

    // Fallback 1: Copy PNG to clipboard on desktop browsers that support ClipboardItem
    try {
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setFeedback('Copied image to clipboard!');
        return;
      }
    } catch {
      // Fall through to direct download
    }

    // Fallback 2: Direct download
    triggerDownload(blob);
  }, [blob, filename, percent, sceneName, triggerDownload]);

  return (
    <div
      className="confirm-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      onClick={onClose}
    >
      <div className="share-modal" onClick={(e) => e.stopPropagation()}>
        <div className="share-modal-header">
          <h3 id="share-modal-title">Share Scene</h3>
          <button
            type="button"
            className="icon-btn subtle"
            onClick={onClose}
            aria-label="Close share dialog"
          >
            <X size={16} />
          </button>
        </div>

        {/* Angle selector: Default Angle vs Current View */}
        <div className="share-angle-row" role="tablist" aria-label="Camera angle">
          <button
            type="button"
            role="tab"
            aria-selected={angle === 'default'}
            className={`share-angle-pill ${angle === 'default' ? 'active' : ''}`}
            onClick={() => setAngle('default')}
          >
            <Compass size={14} />
            <span>Default Angle</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={angle === 'current'}
            className={`share-angle-pill ${angle === 'current' ? 'active' : ''}`}
            onClick={() => setAngle('current')}
          >
            <Eye size={14} />
            <span>Current View</span>
          </button>
        </div>

        {/* Live 1:1 preview */}
        <div className="share-preview-frame">
          {previewUrl ? (
            <img src={previewUrl} alt={`${sceneName} share preview`} className="share-preview-img" />
          ) : (
            <div className="share-preview-loading">
              {busy ? 'Rendering snapshot…' : 'Preview unavailable'}
            </div>
          )}
        </div>

        {/* Title badge toggle + status */}
        <div className="share-options-row">
          <button
            type="button"
            className={`chip-btn ${showCaption ? 'active' : ''}`}
            onClick={() => setShowCaption((v) => !v)}
            aria-pressed={showCaption}
          >
            <Tag size={13} />
            <span>{showCaption ? 'Title Card On' : 'Title Card Off'}</span>
          </button>

          {feedback && (
            <span className="share-feedback" role="status">
              <Check size={13} />
              {feedback}
            </span>
          )}
        </div>

        {/* Primary actions: Native Share + Save PNG */}
        <div className="share-actions">
          <button
            type="button"
            className="pill-btn share-primary-btn"
            onClick={() => void handleShare()}
            disabled={!blob || busy}
          >
            <Share2 size={15} />
            <span>Share</span>
          </button>
          <button
            type="button"
            className="pill-btn"
            onClick={handleDownload}
            disabled={!blob || busy}
          >
            <Download size={15} />
            <span>Save PNG</span>
          </button>
        </div>
      </div>
    </div>
  );
}
