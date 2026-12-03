import type { MetadataRoute } from "next";
import { links, siteOrigin } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { ru: "/", en: "/en/" },
    links.caseMoud,
  ];

  return pages.flatMap((page) => {
    const languages = {
      ru: `${siteOrigin}${page.ru}`,
      en: `${siteOrigin}${page.en}`,
    };
    return Object.values(languages).map((url) => ({
      url,
      alternates: { languages },
    }));
  });
}
