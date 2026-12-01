import { Header } from "@/components/sections/Header";
import { Hero } from "@/components/sections/Hero";
import { Cases } from "@/components/sections/Cases";
import { Experience } from "@/components/sections/Experience";
import { Visuals } from "@/components/sections/Visuals";
import { ContactFooter } from "@/components/sections/ContactFooter";
import { content, type Lang } from "@/lib/content";
import { ScrollThumb } from "./ScrollThumb";
import { ScrollActions } from "./ScrollActions";

export function HomePage({ lang }: { lang: Lang }) {
  const t = content[lang];
  return (
    <>
      <div className="language-page relative">
        <Header t={t.header} lang={lang} />
        <main>
          <Hero t={t.hero} lang={lang} />
          <Cases t={t.cases} lang={lang} />
          <Experience t={t.experience} />
          <Visuals t={t.visuals} lang={lang} />
        </main>
        <ContactFooter lang={lang}>
          {lang === "ru" ? (
            <>Напиши, куда угодно — обсудим<br className="hidden md:block" />{" "}твою вакансию, продукт или идею</>
          ) : (
            <>Get in touch and let’s talk<br className="hidden md:block" />{" "}about your role, product, or idea</>
          )}
        </ContactFooter>
      </div>
      <ScrollActions revealAfter="hero-actions" label={lang === "ru" ? "Быстрые контакты" : "Quick contact"} />
      <ScrollThumb />
    </>
  );
}
