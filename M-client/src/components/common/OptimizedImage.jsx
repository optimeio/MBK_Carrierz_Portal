import Image from 'next/image';
import { useState } from 'react';

/**
 * OptimizedImage — Performance-first image component
 * ──────────────────────────────────────────────────
 * Features:
 *  - AVIF/WebP auto-format via Next.js image optimization
 *  - Lazy loading by default, priority (preload) for hero/banner images
 *  - Blur-up placeholder during load
 *  - Graceful error fallback to a branded placeholder
 *  - Responsive sizes attribute for correct srcset selection
 *  - Unoptimized passthrough for data: URIs and SVGs
 */

// Neutral grey 1×1 blur placeholder (lightweight)
const BLUR_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

const FALLBACK_SRC = '/logos/mbkz-64.png';

const isUnoptimizable = (src) =>
  !src ||
  src.startsWith('data:') ||
  src.endsWith('.svg') ||
  src.startsWith('blob:');

export default function OptimizedImage({
  src,
  alt,
  width,
  height,
  priority = false,      // Set true for hero/banner images — adds <link rel="preload">
  fill = false,          // Set true to fill the parent container
  sizes,                 // Responsive srcset hint, e.g. "(max-width: 768px) 100vw, 50vw"
  quality = 80,
  className = '',
  style,
  fallbackSrc = FALLBACK_SRC,
  objectFit = 'cover',
  onLoad,
  ...props
}) {
  const [imgSrc, setImgSrc] = useState(src || FALLBACK_SRC);
  const [isLoaded, setIsLoaded] = useState(false);

  const handleError = () => {
    if (imgSrc !== fallbackSrc) {
      setImgSrc(fallbackSrc);
    }
  };

  const handleLoad = (e) => {
    setIsLoaded(true);
    onLoad?.(e);
  };

  // Skip Next.js optimization for data URIs and SVGs
  const unoptimized = isUnoptimizable(imgSrc);

  const wrapperStyle = fill
    ? { position: 'relative', ...style }
    : {
        position: 'relative',
        width: width ? `${width}px` : '100%',
        height: height ? `${height}px` : 'auto',
        overflow: 'hidden',
        ...style,
      };

  return (
    <div
      className={`optimized-img-wrapper ${className}`}
      style={wrapperStyle}
    >
      <Image
        src={imgSrc}
        alt={alt || ''}
        {...(fill ? { fill: true } : { width: width || 500, height: height || 300 })}
        loading={priority ? 'eager' : 'lazy'}
        priority={priority}
        placeholder={unoptimized ? 'empty' : 'blur'}
        blurDataURL={unoptimized ? undefined : BLUR_DATA_URL}
        quality={quality}
        sizes={
          sizes ||
          (fill
            ? '(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw'
            : undefined)
        }
        unoptimized={unoptimized}
        onError={handleError}
        onLoad={handleLoad}
        style={{
          objectFit,
          width: '100%',
          height: '100%',
          transition: 'opacity 0.3s ease',
          opacity: isLoaded ? 1 : 0.6,
        }}
        {...props}
      />
    </div>
  );
}
