"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { links } from "@/lib/site";

function goBack(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !document.referrer) return;
  const previous = new URL(document.referrer);
  if (previous.origin === location.origin && ["/", "/en/"].includes(previous.pathname)) {
    event.preventDefault();
    history.back();
  }
}

export function ScrollActions({ revealAfter, back = false, label }: {
  revealAfter: string;
  back?: boolean;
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
        <Button href="/" onClick={goBack} variant="secondary" size="sm" content="icon" aria-label="Вернуться на главную" icon={<Icon name="arrow-left" />} />
      )}
      <Button href={links.telegram} size="sm" content="text-icon" label="Telegram" className="ml-auto pr-2.5! text-[16px]!" icon={<Icon name="paperplane" />} />
    </nav>
  );
}
