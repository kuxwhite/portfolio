"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { links } from "@/lib/site";

export function ScrollActions({ revealAfter, back, switchToTopAt, topLabel, label }: {
  revealAfter: string;
  back?: { href: string; label: string };
  switchToTopAt?: string;
  topLabel: string;
  label: string;
}) {
  const [visible, setVisible] = useState(false);
  const [showTop, setShowTop] = useState(!back);
  const isCase = Boolean(back);

  useEffect(() => {
    const intro = document.getElementById(revealAfter);
    const lastSection = switchToTopAt ? document.getElementById(switchToTopAt) : null;
    if (!intro || (switchToTopAt && !lastSection)) return;
    let frame = 0;
    let start = 0;
    let switchAt = 0;
    let shown: boolean | undefined;
    let topShown: boolean | undefined;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const next = isCase ? y > start : y >= start;
      const nextTop = !isCase || y >= switchAt;
      if (next !== shown) {
        shown = next;
        setVisible(next);
      }
      if (nextTop !== topShown) {
        topShown = nextTop;
        setShowTop(nextTop);
      }
    };
    const measure = () => {
      const viewport = window.innerHeight;
      const y = window.scrollY;
      const introBounds = intro.getBoundingClientRect();
      start = isCase ? Math.max(0, introBounds.top + y - viewport) : introBounds.bottom + y;
      if (lastSection) switchAt = lastSection.getBoundingClientRect().top + y - viewport / 2;
      if (!frame) update();
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    measure();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", measure);
    const resize = new ResizeObserver(measure);
    resize.observe(document.body);
    resize.observe(intro);
    if (lastSection) resize.observe(lastSection);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", measure);
    };
  }, [revealAfter, isCase, switchToTopAt]);

  return (
    <nav className="scroll-actions" aria-label={label} inert={!visible} data-visible={visible || undefined}>
      {back && !showTop ? (
        <Button href={back.href} data-case-back variant="secondary" size="sm" content="icon" aria-label={back.label} icon={<Icon name="arrow-left" />} />
      ) : (
        <Button href="#page-top" data-scroll-top variant="secondary" size="sm" content="icon" aria-label={topLabel} icon={<Icon name="arrow-up" />} />
      )}
      <Button href={links.telegram} size="sm" content="text-icon" label="Telegram" className="ml-auto pr-2.5! text-[16px]!" icon={<Icon name="paperplane" />} />
    </nav>
  );
}
