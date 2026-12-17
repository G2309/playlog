import type { ImageMetadata } from 'astro';

const images = import.meta.glob<ImageMetadata>('../assets/**/*.{png,jpg,jpeg,webp,avif}', { eager: true });

export function findImage(path: string | null | undefined): ImageMetadata | undefined {
  if (!path) return undefined;
  const clean = path.replace(/^\.?\//, '');
  return images[`../assets/${clean}`]?.default;
}

export function assetUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${import.meta.env.BASE_URL}/${path.replace(/^\//, '')}`;
}
