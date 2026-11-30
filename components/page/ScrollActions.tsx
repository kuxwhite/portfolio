"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { links } from "@/lib/site";

export function ScrollActions({ revealAfter, back, label }: {
  revealAfter: string;
  back?: { href: string; label: string };
  label: string;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const intro = document.getElementById(revealAfter);
    const contact = document.getElementById("page-contact");
    if (!intro || !contact) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const trigger = intro.getBoundingClientRect();
      const pastIntro = back ? scrollY > 0 && trigger.top < innerHeight : trigger.bottom <= 0;
      setVisible(pastIntro && contact.getBoundingClientRect().top >= innerHeight);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    const resize = new ResizeObserver(queue);
    resize.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [revealAfter, back]);

  return (
    <nav className="scroll-actions" aria-label={label} inert={!visible} data-visible={visible || undefined}>
      {back && (
        <Button href={back.href} data-case-back variant="secondary" size="sm" content="icon" aria-label={back.label} icon={<Icon name="arrow-left" />} />
      )}
      <Button href={links.telegram} size="sm" content="text-icon" label="Telegram" className="ml-auto pr-2.5! text-[16px]!" icon={<Icon name="paperplane" />} />
    </nav>
  );
}
