import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import { content, type Lang } from "@/lib/content";
import { siteOrigin } from "@/lib/site";
import { languageNavigation } from "./languageNavigation";
import "@fontsource/geist-mono/500.css";
import "@/app/globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export function metadataFor(lang: Lang): Metadata {
  return {
    metadataBase: new URL(siteOrigin),
    title: content[lang].meta.title,
    description: content[lang].meta.description,
    alternates: { canonical: lang === "ru" ? "/" : "/en/", languages: { ru: "/", en: "/en/" } },
    openGraph: {
      type: "website",
      title: content[lang].meta.title,
      description: content[lang].meta.description,
      locale: lang === "ru" ? "ru_RU" : "en_US",
      url: lang === "ru" ? "/" : "/en/",
    },
  };
}

export function RootDocument({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  preload("/fonts/SF-Pro-Display-Medium.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  preload("/fonts/SF-Pro-Display-Regular.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: languageNavigation }} />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
