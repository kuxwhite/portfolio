"use client";

import { useEffect, useRef } from "react";
import { asset } from "@/lib/asset";
import type { Lang } from "@/lib/content";
import layouts from "./cover-frames.json";

const screens = ["face-id", "loan", "home", "debit", "history"] as const;
const loopSeconds = 16.2;
type Layout = typeof layouts.mobile;
type Phone = Layout["phones"][number];

function pose(phone: Phone, layout: Layout, frame: number[]) {
  const [, x, y, scale, angle, opacity] = frame;
  return {
    opacity,
    transform: `translate(${x / phone.width * 100}%, ${y / phone.height * 100}%) scale(${scale}) perspective(${phone.perspective / layout.width * 100}cqw) rotateY(${angle}deg)`,
  };
}

export function MoudCover({ label, lang }: { label: string; lang: Lang }) {
  const cover = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = cover.current;
    if (!root) return;
    const desktop = matchMedia("(min-width: 768px)");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let animations: Animation[] = [];

    function sync() {
      const play = visible && !document.hidden;
      for (const animation of animations) {
        if (play) animation.play();
        else animation.pause();
      }
    }

    function setLayout() {
      for (const animation of animations) animation.cancel();
      animations = [];
      if (!root || reduce.matches) return;
      const size = desktop.matches ? "desktop" : "mobile";
      const layout = layouts[size];
      const phones = root.querySelectorAll<HTMLElement>(`[data-cover-layout="${size}"] > div`);
      animations = Array.from(phones, (element, index) => {
        const phone = layout.phones[index];
        // The first and last Figma poses are identical. Hold the last pose before repeating.
        const keyframes = phone.frames.map((frame) => ({ ...pose(phone, layout, frame), offset: frame[0] / loopSeconds }));
        keyframes.push({ ...pose(phone, layout, phone.frames.at(-1)!), offset: 1 });
        const animation = element.animate(keyframes, { duration: loopSeconds * 1000, iterations: Infinity });
        animation.pause();
        animation.currentTime = 0;
        return animation;
      });
      sync();
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(root);
    setLayout();
    desktop.addEventListener("change", setLayout);
    reduce.addEventListener("change", setLayout);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      desktop.removeEventListener("change", setLayout);
      reduce.removeEventListener("change", setLayout);
      document.removeEventListener("visibilitychange", sync);
      for (const animation of animations) animation.cancel();
    };
  }, []);

  return (
    <div className="moud-cover" role="img" aria-label={label} ref={cover}>
      {Object.entries(layouts).map(([size, layout]) => (
        <div key={size} className="moud-cover-orbit" data-cover-layout={size} aria-hidden>
          {layout.phones.map((phone, index) => (
            <div key={screens[index]} className="moud-cover-phone" style={{
              left: `${phone.x / layout.width * 100}%`,
              top: `${phone.y / layout.height * 100}%`,
              width: `${phone.width / layout.width * 100}%`,
              height: `${phone.height / layout.height * 100}%`,
              borderRadius: `${phone.radius / phone.width * 100}% / ${phone.radius / phone.height * 100}%`,
              ...pose(phone, layout, phone.frames[0]),
            }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset(`moud-case/${lang}/cover/${screens[index]}.webp`)} alt="" draggable={false} width={640} height={1392} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
