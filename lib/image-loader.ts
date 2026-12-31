/**
 * Loader de next/image. Las fotos locales ya vienen en varios anchos, generados por
 * scripts/build-images.mjs; así no se usa el optimizador de Vercel.
 */
export default function imageLoader({ src, width }: { src: string; width: number }) {
  if (src.startsWith("https://images.unsplash.com/")) {
    // Unsplash ajusta el tamaño en su propio CDN.
    const url = new URL(src);
    const w = Number(url.searchParams.get("w"));
    const h = Number(url.searchParams.get("h"));
    if (w && h) url.searchParams.set("h", String(Math.round((h * width) / w)));
    url.searchParams.set("w", String(width));
    url.searchParams.set("auto", "format");
    return url.href;
  }
  const file = src.split("?")[0];
  // Fotos externas, SVG y data: se sirven tal cual.
  if (!file.startsWith("/") || file.startsWith("//") || !/\.(jpe?g|png|webp|avif)$/i.test(file)) return src;
  return `/img${encodeURI(decodeURI(file)).replaceAll("+", "%2B")}/${width}.webp`;
}
