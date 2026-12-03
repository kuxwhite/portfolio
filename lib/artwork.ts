import { asset } from "./asset";

export const cardSurface = asset("cases/card/surface-compact.webp");

/** Density variants of the same Figma export. Sizes at the call site describe the layout. */
export function artworkSources(path: string, width: number, maxDensity: 2 | 3 = 3) {
  const src = asset(`${path}.webp`);
  const variants = [
    `${src} ${width}w`,
    `${asset(`${path}-2x.webp`)} ${width * 2}w`,
  ];
  if (maxDensity === 3) variants.push(`${asset(`${path}-3x.webp`)} ${width * 3}w`);
  return {
    src,
    srcSet: variants.join(", "),
  };
}
