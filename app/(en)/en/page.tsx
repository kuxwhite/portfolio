import { HomePage } from "@/components/page/HomePage";
import { homeSocialMetadata } from "@/components/page/RootDocument";

export const metadata = homeSocialMetadata("en");

export default function Page() {
  return <HomePage lang="en" />;
}

