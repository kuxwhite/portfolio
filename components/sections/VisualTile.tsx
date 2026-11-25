import { asset } from "@/lib/asset";
import type { CSSProperties } from "react";

export type VisualMedia =
  | { kind: "image"; src: string; alt: string }
  | { kind: "video"; src: string; poster?: string; label: string };

/** A visual card (radius/visual, bg/subtle as in Figma). Empty until `media` is given. */
export function VisualTile({ ratio, media, radius }: { ratio: [number, number]; media?: VisualMedia; radius: number }) {
  return (
    <div className="visual-gallery-tile relative w-full overflow-hidden" style={{ aspectRatio: `${ratio[0]} / ${ratio[1]}`, "--tile-radius": `${radius}px` } as CSSProperties}>
      {media?.kind === "image" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={asset(media.src)} alt={media.alt} loading="lazy" decoding="async" fetchPriority="low" className="absolute inset-0 block size-full object-cover" />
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
