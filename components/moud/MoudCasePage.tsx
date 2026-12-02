import type { ReactNode } from "react";
import { MoudFlowPreview } from "@/components/moud/MotionPreview";
import { MoudCover } from "@/components/moud/MoudCover";
import { ProductTabs } from "@/components/moud/ProductTabs";
import { ScrollActions } from "@/components/page/ScrollActions";
import { ScrollThumb } from "@/components/page/ScrollThumb";
import { ContactFooter } from "@/components/sections/ContactFooter";
import { Header } from "@/components/sections/Header";
import { asset } from "@/lib/asset";
import { content, type Lang } from "@/lib/content";
import { links } from "@/lib/site";
import { caseSections } from "./copy";
import "./moud.css";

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

function CaseSection({ section, children }: { section: (typeof caseSections.ru)[number]; children: ReactNode }) {
  const titleId = `moud-${section.id}`;
  return (
    <section id={`moud-section-${section.id}`} className={`moud-section moud-section-${section.id}`} aria-labelledby={titleId}>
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

function ResponsiveArtwork({ name, alt, mobile, desktop, lang }: {
  lang: Lang;
  name: string;
  alt: string;
  mobile: [number, number];
  desktop: [number, number];
}) {
  return (
    <picture className={`moud-art moud-art-${name}`}>
      <source
        media="(min-width: 768px)"
        srcSet={media(`${lang}/${name}-desktop.webp`)}
        width={desktop[0]}
        height={desktop[1]}
      />
      <img src={media(`${lang}/${name}-mobile.webp`)} width={mobile[0]} height={mobile[1]} alt={alt} loading="lazy" decoding="async" />
    </picture>
  );
}

const qrScreens = [
  { file: "qr-payments", ru: "Главный экран платежей с плиткой оплаты по QR-коду", en: "Payments screen with the QR payment tile" },
  { file: "qr-scan", ru: "Сканирование QR-кода камерой телефона", en: "QR code scanner" },
  { file: "qr-confirm", ru: "Подтверждение оплаты с магазином, суммой и счётом списания", en: "Payment confirmation with merchant, amount and funding account" },
];

export function MoudCasePage({ lang }: { lang: Lang }) {
  const ru = lang === "ru";
  const homeHref = ru ? "/" : "/en/";
  const sections = caseSections[lang];
  return (
    <>
    <main className="moud-case language-page">
      <div className="moud-hero">
        <Header t={content[lang].header} lang={lang} routes={links.caseMoud} homeHref={homeHref} />
        <h1 className="moud-hero-title">
          <span className="moud-brand">
            {ru ? "Банк Moud" : "Moud Bank"}
            <span className="moud-brand-mark">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={media("brand.png")} width={48} height={48} alt="" />
            </span>
          </span>
          <span>{ru ? <>Редизайн ключевых сценариев<br />мобильного приложения</> : <>Redesigning key flows<br />for a mobile banking app</>}</span>
        </h1>
        <MoudCover lang={lang} label={ru ? "Экраны мобильного банка Moud" : "Moud mobile banking screens"} />
        <p className="type-overline text-fg-muted">{ru ? "Финтех · B2C · Мобилка" : "Fintech · B2C · Mobile"}</p>
      </div>

      <CaseSection section={sections[0]}>
        <MoudFlowPreview lang={lang} flow="loan" label={ru ? "Погашение кредита" : "Loan repayment"} />
      </CaseSection>

      <CaseSection section={sections[1]}>
        <MoudFlowPreview lang={lang} flow="transfer" label={ru ? "Перевод по номеру телефона" : "Phone number transfer"} />
      </CaseSection>

      <CaseSection section={sections[2]}>
        <ResponsiveArtwork lang={lang} name="home" alt={ru ? "Главная банка, банковские продукты и ближайший банкомат" : "Banking dashboard, products and the nearest ATM"} mobile={[350, 669]} desktop={[870, 599]} />
      </CaseSection>

      <CaseSection section={sections[3]}>
        <ProductTabs lang={lang} />
      </CaseSection>

      <CaseSection section={sections[4]}>
        <div className="moud-qr-strip no-scrollbar" role="region" aria-label={ru ? "Три экрана оплаты по QR-коду" : "Three QR payment screens"} tabIndex={0}>
          <ul>
            {qrScreens.map((screen) => (
              <li key={screen.file}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={media(`${lang}/${screen.file}.webp`)} width={402} height={874} alt={screen[lang]} loading="lazy" decoding="async" />
              </li>
            ))}
          </ul>
        </div>
      </CaseSection>

      <ContactFooter lang={lang}>
        {ru ? (
          <><span className="text-fg-muted">Спасибо за внимание!</span><br />
            Напиши, куда угодно — обсудим<br className="hidden md:block" />{" "}этот проект, твой продукт или идею</>
        ) : (
          <><span className="text-fg-muted">Thanks for reading!</span><br />
            Get in touch to discuss this project,<br className="hidden md:block" />{" "}your product, or an idea.</>
        )}
      </ContactFooter>
    </main>
      <ScrollActions revealAfter="moud-section-loan" back={{ href: homeHref, label: ru ? "Вернуться на главную" : "Back to home" }} label={ru ? "Навигация по кейсу" : "Case navigation"} />
      <ScrollThumb />
    </>
  );
}
