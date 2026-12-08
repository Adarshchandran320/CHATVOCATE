import { useState } from 'react';
import { getAssetUrl } from '../utils/assets';

export default function ArchivalImage({
  filename,
  alt = '',
  className = '',
  wrapperClassName = '',
  fallbackClassName = '',
  decorative = false,
  parallax = false,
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
        className={`bg-surface flex items-center justify-center p-4 text-center ${
          fallbackClassName || wrapperClassName || className
        }`}
      >
        <span className="font-label text-label-sm uppercase text-secondary/70 tracking-widest">
          {filename}
        </span>
      </div>
    );
  }

  const imgEl = (
    <img
      src={src}
      alt={alt}
      aria-hidden={decorative ? 'true' : undefined}
      data-parallax-img={parallax ? 'true' : undefined}
      style={parallax ? { willChange: 'transform' } : undefined}
      onError={() => setErrored(true)}
      className={className}
    />
  );

  if (parallax) {
    return (
      <div
        data-parallax-frame="true"
        className={`overflow-hidden ${wrapperClassName}`.trim()}
      >
        {imgEl}
      </div>
    );
  }

  return imgEl;
}
