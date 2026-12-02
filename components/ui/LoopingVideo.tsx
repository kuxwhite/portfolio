"use client";

import { useEffect, useRef, type VideoHTMLAttributes } from "react";
import { PLAYBACK_PAUSE_MS } from "@/lib/motion/playback";

const desktop = "(min-width: 768px)";

type Props = Omit<VideoHTMLAttributes<HTMLVideoElement>, "src" | "loop" | "autoPlay"> & {
  source: string;
  desktopSource?: string;
  fallbackSource?: string;
  pauseMs?: number;
  restartFadeMs?: number;
};

export function LoopingVideo({ source, desktopSource, fallbackSource, pauseMs = PLAYBACK_PAUSE_MS, restartFadeMs = 0, ...props }: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const player = ref.current;
    if (!player) return;

    const layout = matchMedia(desktop);
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = !("IntersectionObserver" in window);
    let restartAt = 0;
    let timer: number | undefined;
    let useFallback = false;
    const retryWithFallback = () => {
      if (!fallbackSource || useFallback) return;
      useFallback = true;
      sync();
    };

    function sync() {
      if (!player) return;
      window.clearTimeout(timer);

      if (reducedMotion.matches) {
        player.pause();
        if (player.hasAttribute("src")) {
          player.removeAttribute("src");
          player.load();
        }
        delete player.dataset.videoStarted;
        delete player.dataset.videoReturning;
        restartAt = 0;
        return;
      }
      if (!visible || document.hidden) {
        player.pause();
        return;
      }

      const preferred = layout.matches && desktopSource ? desktopSource : source;
      const nextSource = fallbackSource && (useFallback || (!player.canPlayType('video/mp4; codecs="avc1.640028"')
        && player.canPlayType('video/webm; codecs="vp9"'))) ? fallbackSource : preferred;
      if (player.getAttribute("src") !== nextSource) {
        delete player.dataset.videoStarted;
        delete player.dataset.videoReturning;
        player.src = nextSource;
        restartAt = 0;
      }
      const wait = restartAt - performance.now();
      if (wait > 0) {
        if (restartFadeMs && wait <= restartFadeMs + 2) {
          player.dataset.videoReturning = "true";
          timer = window.setTimeout(sync, wait);
        } else {
          timer = window.setTimeout(sync, wait - restartFadeMs);
        }
        return;
      }
      if (player.ended) {
        if (restartFadeMs) player.dataset.videoReturning = "true";
        player.currentTime = 0;
      }
      if (player.paused) void player.play().catch((error: DOMException) => {
        if (error.name === "NotSupportedError") retryWithFallback();
      });
    }

    const end = () => {
      restartAt = performance.now() + pauseMs;
      sync();
    };
    const playing = () => {
      player.dataset.videoStarted = "true";
      delete player.dataset.videoReturning;
    };
    const observer = "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => {
          visible = entry.intersectionRatio >= 0.25;
          sync();
        }, { threshold: 0.25 })
      : null;

    observer?.observe(player);
    player.addEventListener("ended", end);
    player.addEventListener("playing", playing);
    player.addEventListener("error", retryWithFallback);
    layout.addEventListener("change", sync);
    reducedMotion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      window.clearTimeout(timer);
      observer?.disconnect();
      player.pause();
      player.removeEventListener("ended", end);
      player.removeEventListener("playing", playing);
      player.removeEventListener("error", retryWithFallback);
      layout.removeEventListener("change", sync);
      reducedMotion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [source, desktopSource, fallbackSource, pauseMs, restartFadeMs]);

  return <video {...props} ref={ref} muted playsInline preload="none" />;
}
