import type { CSSProperties, ReactEventHandler } from 'react'

import { getResponsiveImage } from '@/lib/site/responsive-images'

type ResponsivePictureProps = {
  src: string
  alt: string
  sizes: string
  className?: string
  style?: CSSProperties
  width?: number
  height?: number
  loading?: 'eager' | 'lazy'
  fetchPriority?: 'high' | 'low' | 'auto'
  decoding?: 'async' | 'sync' | 'auto'
  onLoad?: ReactEventHandler<HTMLImageElement>
  onError?: ReactEventHandler<HTMLImageElement>
}

/**
 * Renders AVIF/WebP variants when the source has an entry in
 * src/lib/site/responsive-images.json, otherwise falls back to a plain img.
 */
export function ResponsivePicture({
  src,
  alt,
  sizes,
  className,
  style,
  width,
  height,
  loading = 'lazy',
  fetchPriority,
  decoding = 'async',
  onLoad,
  onError,
}: ResponsivePictureProps) {
  const image = getResponsiveImage(src)

  if (!image) {
    return (
      <img
        src={src}
        alt={alt}
        className={className}
        style={style}
        width={width}
        height={height}
        loading={loading}
        fetchPriority={fetchPriority}
        decoding={decoding}
        onLoad={onLoad}
        onError={onError}
      />
    )
  }

  return (
    <picture style={{ display: 'contents' }}>
      <source type="image/avif" srcSet={image.avif} sizes={sizes} />
      <source type="image/webp" srcSet={image.webp} sizes={sizes} />
      <img
        src={image.fallback}
        alt={alt}
        className={className}
        style={style}
        width={width ?? image.width}
        height={height ?? image.height}
        loading={loading}
        fetchPriority={fetchPriority}
        decoding={decoding}
        onLoad={onLoad}
        onError={onError}
      />
    </picture>
  )
}
