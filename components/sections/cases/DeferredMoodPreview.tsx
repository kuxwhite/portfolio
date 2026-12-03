"use client";

import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import { cardSurface } from "@/lib/artwork";

type Preview =
  | { kind: "flow"; Component: typeof import("./MoodFlow").MoodFlow }
  | { kind: "card"; Component: typeof import("./FlipCard").FlipCard };

const dimensions = { desktop: [424, 542], mobile: [350, 436], debit: [424, 300] } as const;
const authImages = ["jelly-blob.webp", "faceid-icon.svg", "status-bar.svg"].map((file) => asset(`motion/auth/${file}`));
const debitImages = [cardSurface, ...["m", "mir", "eye", "rim", "edge"].map((file) => asset(`cases/card/${file}.svg`))];

function decodeImages(paths: string[]) {
  return Promise.all(paths.map((path) => {
    const image = new Image();
    image.src = path;
    return image.decode().catch(() => undefined);
  }));
}

export function DeferredMoodPreview({ variant, label, flipLabel = "", english }: {
  variant: keyof typeof dimensions;
  label: string;
  flipLabel?: string;
  english: boolean;
}) {
  const slot = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<Preview>();
  const [matches, setMatches] = useState(false);
  const isCard = variant === "debit";
  const isDesktop = variant !== "mobile";
  const [width, height] = dimensions[variant];

  useEffect(() => {
    const element = slot.current;
    if (!element) return;
    const media = matchMedia("(min-width: 768px)");
    let active = true;
    let near = false;
    let visibleAtEntry = false;
    let hasScrolled = window.scrollY > 0;
    let loading = false;

    const sync = () => {
      const currentLayout = media.matches === isDesktop;
      setMatches(currentLayout);
      if (!currentLayout || !near || (!hasScrolled && !visibleAtEntry) || loading ||
        document.readyState !== "complete") return;
      loading = true;
      const component: Promise<Preview> = isCard
        ? import("./FlipCard").then(({ FlipCard }) => ({ kind: "card", Component: FlipCard }))
        : import("./MoodFlow").then(({ MoodFlow }) => ({ kind: "flow", Component: MoodFlow }));
      // Prepare the visible frame so replacing the poster does not flash an empty phone.
      void Promise.all([
        component,
        decodeImages(isCard ? debitImages : authImages),
        document.fonts?.load('500 16px "SF Pro Rounded"').catch(() => undefined),
        document.fonts?.load('400 16px "SF Pro Rounded"').catch(() => undefined),
      ]).then(([next]) => {
        if (active) setPreview(next);
      }).catch(() => {
        loading = false;
      });
    };

    const observer = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      const { top, bottom, height } = entry.boundingClientRect;
      const visibleHeight = Math.min(window.innerHeight, bottom) - Math.max(0, top);
      visibleAtEntry = height > 0 && visibleHeight >= height / 4;
      sync();
    }, { rootMargin: "160px 0px" });
    const onScroll = () => {
      if (window.scrollY <= 0) return;
      hasScrolled = true;
      window.removeEventListener("scroll", onScroll);
      sync();
    };
    observer.observe(element);
    if (!hasScrolled) window.addEventListener("scroll", onScroll, { passive: true });
    media.addEventListener("change", sync);
    window.addEventListener("load", sync, { once: true });

    return () => {
      active = false;
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      media.removeEventListener("change", sync);
      window.removeEventListener("load", sync);
    };
  }, [isCard, isDesktop]);

  const player = matches ? preview : undefined;
  return (
    <div ref={slot} className="relative w-full" style={{ aspectRatio: `${width} / ${height}` }}>
      {player?.kind === "flow" ? (
        <player.Component label={label} english={english} desktop={isDesktop} />
      ) : player?.kind === "card" ? (
        <player.Component label={label} flipLabel={flipLabel} language={english ? "en" : "ru"} previewScale={276 / 322} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={asset(`cases/posters/${variant}-${english ? "en" : "ru"}.webp`)} width={width} height={height}
          alt={label} loading="lazy" decoding="async" className="absolute inset-0 size-full" />
      )}
    </div>
  );
}
