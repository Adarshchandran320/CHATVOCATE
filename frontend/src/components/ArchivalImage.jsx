import { useState } from 'react';
import { getAssetUrl } from '../utils/assets';

export default function ArchivalImage({
  filename,
  alt = '',
  className = '',
  fallbackClassName = '',
  decorative = false,
}) {
  const [errored, setErrored] = useState(false);
  const src = getAssetUrl(filename);

  if (!src || errored) {
    if (decorative) {
      return null;
    }
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-surface flex items-center justify-center p-4 text-center ${fallbackClassName || className}`}
      >
        <span className="font-label text-label-sm uppercase text-secondary/70 tracking-widest">
          {filename}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      aria-hidden={decorative ? 'true' : undefined}
      onError={() => setErrored(true)}
      className={className}
    />
  );
}
