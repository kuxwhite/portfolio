"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { asset } from "@/lib/asset";

const media = (file: string) => asset(`moud-case/${file}`);
const desktop = "(min-width: 768px)";

export function MoudCover() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const player = video.current;
    if (!player) return;

    const layout = window.matchMedia(desktop);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function sync() {
      if (!player) return;
      if (reducedMotion.matches) {
        player.pause();
        setPlaying(false);
        return;
      }

      const source = media(layout.matches ? "cover-desktop.mp4" : "cover-mobile.mp4");
      if (player.getAttribute("src") !== source) {
        setPlaying(false);
        player.src = source;
      }
      void player.play().catch(() => {});
    }

    sync();
    layout.addEventListener("change", sync);
    reducedMotion.addEventListener("change", sync);
    return () => {
      layout.removeEventListener("change", sync);
      reducedMotion.removeEventListener("change", sync);
    };
  }, []);

  return (
    <div className="moud-cover">
      <picture>
        <source media={desktop} srcSet={media("cover-desktop.webp")} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={media("cover-mobile.webp")} alt="Экраны мобильного банка Moud" width={390} height={406} fetchPriority="high" />
      </picture>
      <video
        ref={video}
        className={playing ? "is-playing" : undefined}
        aria-hidden
        onPlaying={() => setPlaying(true)}
        muted
        playsInline
        loop
        preload="none"
      />
    </div>
  );
}

type Flow = "loan" | "transfer";

export function MoudFlowPreview({ flow, label }: { flow: Flow; label: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const attempted = useRef(false);
  const [action, setAction] = useState<"play" | "replay" | null>(null);

  useEffect(() => {
    const player = video.current;
    if (!player) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches || !("IntersectionObserver" in window)) {
      setAction("play");
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.35 || attempted.current) return;
      attempted.current = true;
      observer.disconnect();
      void player.play().catch(() => setAction("play"));
    }, { threshold: 0.35 });

    observer.observe(player);
    return () => observer.disconnect();
  }, []);

  function play() {
    const player = video.current;
    if (!player) return;
    attempted.current = true;
    if (player.ended) player.currentTime = 0;
    void player.play().then(() => setAction(null), () => setAction("play"));
  }

  return (
    <figure className="moud-flow">
      <video
        ref={video}
        src={media(`${flow}.mp4`)}
        poster={media(`${flow}.webp`)}
        width={402}
        height={874}
        aria-label={label}
        onEnded={() => setAction("replay")}
        muted
        playsInline
        preload="none"
      />
      {action && (
        <Button
          className="moud-flow-action"
          size="sm"
          variant="secondary"
          label={action === "replay" ? "Повторить" : "Воспроизвести"}
          aria-label={`${action === "replay" ? "Повторить" : "Воспроизвести"}: ${label}`}
          onClick={play}
        />
      )}
    </figure>
  );
}
