'use client';

import React, { useState, useRef, useEffect } from 'react';
import { X, ZoomIn, ZoomOut, Check, Upload } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { useEscapeKey } from '@/lib/hooks/useEscapeKey';

interface ImageCropperModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (croppedDataUrl: string) => void;
}

export function ImageCropperModal({ isOpen, onClose, onSave }: ImageCropperModalProps) {
  const { tr } = useAppTheme();
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setError(null);
    }
  }, [isOpen]);

  useEscapeKey(isOpen, onClose);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError(tr('Please select a JPEG, PNG, or WebP image.', 'कृपया JPEG, PNG या WebP इमेज चुनें।'));
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError(tr('Image must be 8 MB or smaller.', 'इमेज 8 MB या उससे छोटी होनी चाहिए।'));
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      setImageSrc(String(reader.result));
      setZoom(1);
      setOffsetX(0);
      setOffsetY(0);
    };
    reader.readAsDataURL(file);
  };

  const handleConfirmCrop = () => {
    const img = imgRef.current;
    const canvas = canvasRef.current;
    if (!img || !canvas) return;

    const targetW = 800;
    const targetH = 600;
    canvas.width = targetW;
    canvas.height = targetH;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#111111';
    ctx.fillRect(0, 0, targetW, targetH);

    const scale = Math.max(targetW / img.naturalWidth, targetH / img.naturalHeight) * zoom;
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    const dx = (targetW - drawW) / 2 + offsetX * 2;
    const dy = (targetH - drawH) / 2 + offsetY * 2;

    ctx.drawImage(img, dx, dy, drawW, drawH);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
    onSave(dataUrl);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tr('Upload and crop cover image', 'कवर इमेज अपलोड और क्रॉप करें')}
      className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-lg max-h-[calc(100dvh-5rem)] overflow-y-auto bg-surface border border-border rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-foreground">{tr('Custom Cover Image', 'अपनी कवर इमेज')}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr('Close image cropper', 'इमेज क्रॉपर बंद करें')}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-black/10 dark:hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <p className="text-xs text-red-600 dark:text-red-400 font-medium">{error}</p>
        )}

        {!imageSrc ? (
          <label className="flex flex-col items-center justify-center gap-3 border-2 border-dashed border-border rounded-2xl p-8 cursor-pointer hover:border-primary transition-colors">
            <Upload className="w-8 h-8 text-primary" />
            <span className="text-sm font-medium text-foreground">{tr('Tap to choose JPEG, PNG, or WebP (max 8 MB)', 'JPEG, PNG या WebP चुनने के लिए टैप करें (अधिकतम 8 MB)')}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={handleFileChange}
            />
          </label>
        ) : (
          <div className="space-y-4">
            <div className="relative w-full aspect-[4/3] overflow-hidden rounded-2xl bg-black border border-border">
              <img
                ref={imgRef}
                src={imageSrc}
                alt={tr('Crop preview', 'क्रॉप पूर्वावलोकन')}
                className="w-full h-full object-cover select-none"
                style={{
                  transform: `translate(${offsetX}px, ${offsetY}px) scale(${zoom})`,
                }}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <ZoomOut className="w-4 h-4 text-muted shrink-0" />
                <input
                  type="range"
                  min={1}
                  max={2.5}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  aria-label={tr('Zoom', 'ज़ूम')}
                  className="w-full accent-primary"
                />
                <ZoomIn className="w-4 h-4 text-muted shrink-0" />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs text-muted">
                <label className="space-y-1">
                  <span>{tr('Horizontal', 'क्षैतिज')}</span>
                  <input
                    type="range"
                    min={-120}
                    max={120}
                    value={offsetX}
                    onChange={(e) => setOffsetX(Number(e.target.value))}
                    className="w-full accent-primary"
                  />
                </label>
                <label className="space-y-1">
                  <span>{tr('Vertical', 'ऊर्ध्वाधर')}</span>
                  <input
                    type="range"
                    min={-120}
                    max={120}
                    value={offsetY}
                    onChange={(e) => setOffsetY(Number(e.target.value))}
                    className="w-full accent-primary"
                  />
                </label>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <Button variant="secondary" onClick={() => setImageSrc(null)} className="min-h-[44px]">
                {tr('Choose Another', 'दूसरी चुनें')}
              </Button>
              <Button variant="primary" onClick={handleConfirmCrop} className="min-h-[44px]">
                <Check className="w-4 h-4 mr-1.5" />
                {tr('Apply Cover', 'कवर लगाएं')}
              </Button>
            </div>
          </div>
        )}

        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
}
