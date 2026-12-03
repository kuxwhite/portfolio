import type { Metadata } from "next";
import { MoudCasePage } from "@/components/moud/MoudCasePage";
import { links } from "@/lib/site";

export const metadata: Metadata = {
  title: "Редизайн мобильного банка Moud — Кирилл Новиков",
  description: "Редизайн ключевых сценариев мобильного приложения банка Moud.",
  alternates: { canonical: links.caseMoud.ru, languages: links.caseMoud },
  openGraph: {
    type: "website",
    title: "Редизайн мобильного банка Moud — Кирилл Новиков",
    description: "Редизайн ключевых сценариев мобильного приложения банка Moud.",
    locale: "ru_RU",
    url: links.caseMoud.ru,
  },
};

export default function Page() {
  return <MoudCasePage lang="ru" />;
}
