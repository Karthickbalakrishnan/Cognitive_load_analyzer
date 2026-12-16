/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { useRef, useState } from 'react';
import { ImagePlus, UploadCloud } from 'lucide-react';
import { ACCEPTED_TYPES } from '../utils/imageUtils.js';
import { Button } from './ui.jsx';
import { cx } from './uiTokens.js';

export default function UploadZone({ image, error, onFile, onClear, disabled }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const take = (files) => {
    const file = files?.[0];
    if (file) onFile(file);
  };

  return (
    <div className="space-y-2">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!disabled) take(e.dataTransfer.files);
        }}
        className={cx(
          'relative rounded-lg border-2 border-dashed p-4 text-center transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand',
          dragging ? 'border-brand bg-brand-soft' : 'border-strong bg-canvas',
        )}
      >
        <input
          ref={inputRef}
          id="screenshot-input"
          type="file"
          accept={ACCEPTED_TYPES.join(',')}
          className="sr-only"
          disabled={disabled}
          onChange={(e) => {
            take(e.target.files);
            e.target.value = '';
          }}
        />

        {image ? (
          <div className="space-y-3">
            <img
              src={image.dataUrl}
              alt={`Preview of ${image.name}`}
              className="mx-auto max-h-44 w-auto max-w-full rounded border border-line object-contain"
            />
            <p className="truncate text-sm font-semibold text-ink" title={image.name}>
              {image.name}
            </p>
            <p className="text-sm text-muted">
              {image.width} × {image.height} px
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button size="sm" onClick={() => inputRef.current?.click()} disabled={disabled}>
                <ImagePlus aria-hidden="true" className="h-4 w-4" /> Replace
              </Button>
              <Button size="sm" variant="ghost" onClick={onClear} disabled={disabled}>
                Remove
              </Button>
            </div>
          </div>
        ) : (
          <label htmlFor="screenshot-input" className="block cursor-pointer space-y-1 py-4">
            <UploadCloud aria-hidden="true" className="mx-auto h-8 w-8 text-brand" />
            <span className="block text-base font-semibold text-ink">Add a screenshot</span>
            <span className="block text-sm text-muted">Drop it here, paste with Ctrl/⌘+V, or browse. PNG, JPEG, WebP or GIF.</span>
          </label>
        )}
      </div>
      {error && (
        <p role="alert" className="text-sm font-medium text-crit-ink">
          {error}
        </p>
      )}
    </div>
  );
}
