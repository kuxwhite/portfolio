import { asset } from "@/lib/asset";
import { artworkSources } from "@/lib/artwork";
import type { CSSProperties } from "react";

export type VisualMedia =
  | { kind: "image"; src: string; alt: string; maxDensity?: 2 | 3 }
  | { kind: "video"; src: string; poster?: string; label: string };

/** A visual card (radius/visual, bg/subtle as in Figma). Empty until `media` is given. */
export function VisualTile({ ratio, media, radius }: { ratio: [number, number]; media?: VisualMedia; radius: number }) {
  return (
    <div className="visual-gallery-tile relative w-full overflow-hidden" style={{ aspectRatio: `${ratio[0]} / ${ratio[1]}`, "--tile-radius": `${radius}px` } as CSSProperties}>
      {media?.kind === "image" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img {...artworkSources(media.src, ratio[0], media.maxDensity)} sizes="(max-width: 767px) calc(50vw - 24px), (min-width: 1440px) 440px, calc((100vw - 120px) / 3)"
          alt={media.alt} loading="lazy" decoding="async" fetchPriority="low" className="absolute inset-0 block size-full object-cover" />
      )}
      {media?.kind === "video" && (
        <video
          src={asset(media.src)}
          poster={media.poster ? asset(media.poster) : undefined}
          aria-label={media.label}
          className="absolute inset-0 block size-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        />
      )}
    </div>
  );
}
