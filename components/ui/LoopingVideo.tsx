"use client";

import { useEffect, useRef, type VideoHTMLAttributes } from "react";
import { PLAYBACK_PAUSE_MS } from "@/lib/motion/playback";

const desktop = "(min-width: 768px)";

type Props = Omit<VideoHTMLAttributes<HTMLVideoElement>, "src" | "loop" | "autoPlay"> & {
  source: string;
  desktopSource?: string;
};

export function LoopingVideo({ source, desktopSource, ...props }: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const player = ref.current;
    if (!player) return;

    const layout = matchMedia(desktop);
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = !("IntersectionObserver" in window);
    let restartAt = 0;
    let timer: number | undefined;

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
        restartAt = 0;
        return;
      }
      if (!visible || document.hidden) {
        player.pause();
        return;
      }

      const nextSource = layout.matches && desktopSource ? desktopSource : source;
      if (player.getAttribute("src") !== nextSource) {
        delete player.dataset.videoStarted;
        player.src = nextSource;
        restartAt = 0;
      }
      const wait = restartAt - performance.now();
      if (wait > 0) {
        timer = window.setTimeout(sync, wait);
        return;
      }
      if (player.ended) player.currentTime = 0;
      if (player.paused) void player.play().catch(() => {});
    }

    const end = () => {
      restartAt = performance.now() + PLAYBACK_PAUSE_MS;
      sync();
    };
    const playing = () => { player.dataset.videoStarted = "true"; };
    const observer = "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => {
          visible = entry.intersectionRatio >= 0.25;
          sync();
        }, { threshold: 0.25 })
      : null;

    observer?.observe(player);
    player.addEventListener("ended", end);
    player.addEventListener("playing", playing);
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
      layout.removeEventListener("change", sync);
      reducedMotion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [source, desktopSource]);

  return <video {...props} ref={ref} muted playsInline preload="none" />;
}
