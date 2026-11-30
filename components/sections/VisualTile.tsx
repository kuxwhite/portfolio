import { asset } from "@/lib/asset";
import { artworkSources } from "@/lib/artwork";
import { LoopingVideo } from "@/components/ui/LoopingVideo";
import type { CSSProperties } from "react";

export type VisualMedia =
  | { kind: "image"; src: string; alt: string; maxDensity?: 2 | 3 }
  | { kind: "video"; src: string; poster: string; label: string };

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
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset(media.poster)} alt="" loading="lazy" className="absolute inset-0 block size-full object-cover" />
          <LoopingVideo
            source={asset(media.src)}
            poster={asset(media.poster)}
            pauseMs={1200}
            restartFadeMs={280}
            aria-label={media.label}
            className="pointer-events-none absolute inset-0 block size-full object-cover opacity-0 motion-safe:transition-opacity motion-safe:duration-[280ms] [&[data-video-started]:not([data-video-returning])]:opacity-100"
          />
        </>
      )}
    </div>
  );
}
