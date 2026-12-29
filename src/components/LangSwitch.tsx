"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { inLang, LANG_KEY, LANG_NAMES, LANGS, type Lang } from "@/lib/lang";
import { useSpeech } from "@/lib/use-speech";
import "./lang-switch.css";

/** EN and ID, in every top bar. The visitor stays on the same page, and at the same spot. */
export default function LangSwitch() {
  const { lang, t } = useSpeech();
  const path = usePathname();
  const router = useRouter();

  function pick(e: React.MouseEvent, to: Lang) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    try {
      localStorage.setItem(LANG_KEY, to);
    } catch {
      // the browser keeps nothing: the address still says which language it is
    }
    e.preventDefault();
    if (to !== lang) router.replace(inLang(path, to) + location.hash, { scroll: false });
  }

  return (
    <div className="lang-switch" role="group" aria-label={t.language}>
      {LANGS.map((l) => (
        <Link
          key={l}
          href={inLang(path, l)}
          lang={l}
          hrefLang={l}
          aria-label={`${l.toUpperCase()}, ${LANG_NAMES[l]}`}
          aria-current={l === lang ? "true" : undefined}
          onClick={(e) => pick(e, l)}
        >
          {l.toUpperCase()}
        </Link>
      ))}
    </div>
  );
}
