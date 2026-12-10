import type { ImageMetadata } from 'astro';

const fotos = import.meta.glob<{ default: ImageMetadata }>('/src/assets/fotos/**/*.{jpg,jpeg,png,webp,avif}', {
  eager: true,
});

/** Devuelve la foto de src/assets/fotos, o undefined si todavía no existe. */
export function foto(archivo: string): ImageMetadata | undefined {
  return fotos[`/src/assets/fotos/${archivo}`]?.default;
}
