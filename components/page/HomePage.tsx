import { Header } from "@/components/sections/Header";
import { Hero } from "@/components/sections/Hero";
import { Cases } from "@/components/sections/Cases";
import { Experience } from "@/components/sections/Experience";
import { Visuals } from "@/components/sections/Visuals";
import { content, type Lang } from "@/lib/content";
import { ScrollThumb } from "./ScrollThumb";
import { ScrollActions } from "./ScrollActions";

export function HomePage({ lang }: { lang: Lang }) {
  const t = content[lang];
  return (
    <>
      <div id="page-top" className="language-page relative">
        <Header t={t.header} lang={lang} />
        <main>
          <Hero t={t.hero} lang={lang} />
          <Cases t={t.cases} lang={lang} />
          <Experience t={t.experience} />
          <Visuals t={t.visuals} lang={lang} />
        </main>
      </div>
      <ScrollActions revealAfter="hero-actions" revealTopNearEndOf="visuals"
        topLabel={lang === "ru" ? "Вернуться наверх" : "Back to top"}
        label={lang === "ru" ? "Быстрые контакты" : "Quick contact"} />
      <ScrollThumb />
    </>
  );
}
