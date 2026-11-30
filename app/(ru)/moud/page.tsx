import type { Metadata } from "next";
import type { ReactNode } from "react";
import { MoudCover, MoudFlowPreview } from "@/components/moud/MotionPreview";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { asset } from "@/lib/asset";
import { links } from "@/lib/site";
import { sections } from "./copy";
import "./moud.css";

export const metadata: Metadata = {
  title: "Редизайн мобильного банка Moud — Кирилл Новиков",
  description: "Редизайн ключевых сценариев мобильного приложения банка Moud.",
  alternates: { canonical: "/moud/" },
};

const media = (file: string) => asset(`moud-case/${file}`);

function ResponsiveCopy({ mobile, desktop }: { mobile: string; desktop?: string }) {
  if (!desktop) return mobile;
  return (
    <>
      <span className="moud-mobile-copy">{mobile}</span>
      <span className="moud-desktop-copy">{desktop}</span>
    </>
  );
}

function CaseSection({ section, children }: { section: (typeof sections)[number]; children: ReactNode }) {
  const titleId = `moud-${section.id}`;
  return (
    <section className={`moud-section moud-section-${section.id}`} aria-labelledby={titleId}>
      <div className="moud-intro">
        <h2 id={titleId}>
          <ResponsiveCopy mobile={section.title} desktop={section.desktopTitle} />
        </h2>{" "}
        <span className="moud-intro-detail">
          <ResponsiveCopy mobile={section.body} desktop={section.desktopBody} />
        </span>
      </div>
      {children}
      <ul className="moud-highlights">
        {section.highlights.map(({ icon, text, desktop }) => (
          <li key={icon}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={media(`${icon}.svg`)} width={24} height={24} alt="" loading="lazy" />
            <p><ResponsiveCopy mobile={text} desktop={desktop} /></p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ResponsiveArtwork({ name, alt, mobile, desktop }: {
  name: string;
  alt: string;
  mobile: [number, number];
  desktop: [number, number];
}) {
  return (
    <picture className={`moud-art moud-art-${name}`}>
      <source
        media="(min-width: 768px)"
        srcSet={media(`${name}-desktop.webp`)}
        width={desktop[0]}
        height={desktop[1]}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={media(`${name}-mobile.webp`)} width={mobile[0]} height={mobile[1]} alt={alt} loading="lazy" decoding="async" />
    </picture>
  );
}

const qrScreens = [
  { file: "qr-payments", alt: "Главный экран платежей с плиткой оплаты по QR-коду" },
  { file: "qr-scan", alt: "Сканирование QR-кода камерой телефона" },
  { file: "qr-confirm", alt: "Подтверждение оплаты с магазином, суммой и счётом списания" },
];

export default function MoudCasePage() {
  return (
    <main className="moud-case">
      <header className="moud-hero">
        <h1 className="moud-hero-title">
          <span className="moud-brand">
            Банк Moud
            <span className="moud-brand-mark">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={media("brand.png")} width={48} height={48} alt="" />
            </span>
          </span>
          <span>Редизайн ключевых сценариев<br />мобильного приложения</span>
        </h1>
        <MoudCover />
        <p className="type-overline text-fg-muted">Финтех · B2C · Мобайл</p>
      </header>

      <CaseSection section={sections[0]}>
        <MoudFlowPreview flow="loan" label="Погашение кредита" />
      </CaseSection>

      <CaseSection section={sections[1]}>
        <MoudFlowPreview flow="transfer" label="Перевод по номеру телефона" />
      </CaseSection>

      <CaseSection section={sections[2]}>
        <ResponsiveArtwork name="home" alt="Главная банка, банковские продукты и ближайший банкомат" mobile={[350, 669]} desktop={[870, 599]} />
      </CaseSection>

      <CaseSection section={sections[3]}>
        <figure className="moud-product">
          <ResponsiveArtwork name="product" alt="Экран кредита с балансом и основными действиями" mobile={[350, 462]} desktop={[648, 605]} />
          <figcaption className="moud-product-tabs" aria-label="Карта, кредит, счёт. Показан кредит">
            <span>Карта</span>
            <span className="moud-product-selected">Кредит</span>
            <span>Счёт</span>
          </figcaption>
        </figure>
      </CaseSection>

      <CaseSection section={sections[4]}>
        <div className="moud-qr-strip no-scrollbar" role="region" aria-label="Три экрана оплаты по QR-коду" tabIndex={0}>
          <ul>
            {qrScreens.map(({ file, alt }) => (
              <li key={file}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={media(`${file}.webp`)} width={402} height={874} alt={alt} loading="lazy" decoding="async" />
              </li>
            ))}
          </ul>
        </div>
      </CaseSection>

      <footer className="moud-contact">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="moud-contact-doodle" src={media("doodle.svg")} width={213} height={124} alt="" loading="lazy" />
        <p>
          <span className="text-fg-muted">Спасибо за внимание!</span><br />
          Напиши, куда угодно — обсудим<br className="moud-desktop-copy" />{" "}этот проект, твой продукт или идею
        </p>
        <div className="moud-contact-links">
          <Button href={links.caseMoudEmail} size="sm" variant="secondary" content="text-icon" label="Email" icon={
            // eslint-disable-next-line @next/next/no-img-element
            <img src={media("email.svg")} width={20} height={20} alt="" />
          } />
          <Button href={links.caseMoudTelegram} size="sm" content="text-icon" label="Telegram" icon={<Icon name="paperplane" />} />
        </div>
      </footer>
    </main>
  );
}
