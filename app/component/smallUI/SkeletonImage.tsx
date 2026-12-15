'use client';
import Image from 'next/image';
import { CSSProperties, useState } from 'react';

type SkeletonShape = 'rounded' | 'circle' | 'square';

interface SkeletonImageProps {
  src: string | undefined;
  alt: string;
  // Intrinsic size of the image file. Used for the aspect ratio so the
  // placeholder takes the exact space the image will fill.
  width: number;
  height: number;
  // Sizing classes for the box (e.g. "w-14 h-14" or "w-full"). If only a
  // width is given, the height follows from the aspect ratio.
  className?: string;
  imgClassName?: string;
  // Override the placeholder colour, e.g. a translucent tone on dark screens.
  skeletonClassName?: string;
  shape?: SkeletonShape;
  priority?: boolean;
  style?: CSSProperties;
}

const shapeClass: Record<SkeletonShape, string> = {
  rounded: 'rounded-lg',
  circle: 'rounded-full',
  square: '',
};

/**
 * Reserves the image's space up front and shows a pulsing placeholder
 * of the same shape until it loads, so nothing shifts when it lands.
 */
const SkeletonImage = ({
  src,
  alt,
  width,
  height,
  className = 'w-full',
  imgClassName = '',
  skeletonClassName = 'bg-gray-300/70',
  shape = 'rounded',
  priority = false,
  style,
}: SkeletonImageProps) => {
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const loaded = loadedSrc === src;
  // Remote sprites (PokeAPI) aren't configured for Next's optimizer.
  const isRemote = /^https?:\/\//.test(src ?? '');

  return (
    <span
      className={`relative inline-block shrink-0 ${className}`}
      style={{ aspectRatio: `${width} / ${height}`, ...style }}
    >
      {!loaded && (
        <span
          aria-hidden="true"
          data-testid="image-skeleton"
          className={`absolute inset-0 animate-pulse ${skeletonClassName} ${shapeClass[shape]}`}
        />
      )}
      {src ? (
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          priority={priority}
          unoptimized={isRemote || src.endsWith('.svg')}
          onLoad={() => setLoadedSrc(src ?? null)}
          className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
        />
      ) : null}
    </span>
  );
};

export default SkeletonImage;
