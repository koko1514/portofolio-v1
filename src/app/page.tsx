import { pageMetadata } from "@/lib/seo";
import { SPEECH } from "@/lib/speech";

const { person, t } = SPEECH.en;
const title = t.siteTitle(person.name);

export const metadata = {
  title: { absolute: title },
  ...pageMetadata("en", "/", title, person.description),
};

/** The home page itself is in the layout: see components/story/Home.tsx. */
export default function Page() {
  return null;
}
