import type { Content, Lang } from "@/lib/content";
import { HeroDoodle } from "@/components/hero/HeroDoodle";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { links } from "@/lib/site";

export function Hero({ t, lang }: { t: Content["hero"]; lang: Lang }) {
  return (
    <section className="flex flex-col items-center gap-(--portfolio-section-gap) pb-(--portfolio-section-padding-y) pt-[100px] md:pt-[148px]">
      <div className="content flex justify-center">
        <HeroDoodle label={t.doodleLabel} />
      </div>
      <div className="content flex flex-col gap-(--space-16) text-center md:gap-(--space-24)">
        <h1 className={`type-body-l max-md:leading-6 text-fg-primary ${lang === "en" ? "md:text-balance" : ""}`}>
          {t.pitch.map((line, i) => (
            <span key={i}>
              {i > 0 && <br />}
              {line}
            </span>
          ))}
        </h1>
        <p className="type-overline text-fg-muted">{t.facts}</p>
      </div>
      <nav id="hero-actions" aria-label={lang === "ru" ? "Контакты" : "Contact"} className="flex items-center gap-2">
        <Button href={links.cv[lang]} download variant="secondary" size="sm" content="text-icon"
          label={lang === "ru" ? "Резюме" : "Résumé"} icon={<Icon name="file" />} className="pr-2.5!" />
        <Button href={links.telegram} target="_blank" rel="noopener noreferrer" size="sm" content="text-icon"
          label="Telegram" icon={<Icon name="paperplane" />} className="telegram-shine pr-2.5!" />
      </nav>
    </section>
  );
}
