import { person } from "@/lib/data";
import { pageMetadata, siteTitle } from "@/lib/seo";

export const metadata = pageMetadata("/", siteTitle, person.description);

/** The home page itself is in the layout: see components/story/Home.tsx. */
export default function Page() {
  return null;
}
