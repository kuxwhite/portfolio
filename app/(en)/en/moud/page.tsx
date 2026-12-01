import type { Metadata } from "next";
import { MoudCasePage } from "@/components/moud/MoudCasePage";
import { links } from "@/lib/site";

export const metadata: Metadata = {
  title: "Moud mobile banking redesign — Kirill Novikov",
  description: "Redesigning the key flows in the Moud mobile banking app.",
  alternates: { canonical: links.caseMoud.en, languages: links.caseMoud },
};

export default function Page() {
  return <MoudCasePage lang="en" />;
}
