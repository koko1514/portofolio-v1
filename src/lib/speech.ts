import { CONTENT } from "./content";
import { inLang, type Lang } from "./lang";
import { TEXT } from "./text";

/** Everything a part of the site needs to speak a language: its words, its content and its addresses. */
const make = (lang: Lang) => ({
  lang,
  t: TEXT[lang],
  ...CONTENT[lang],
  to: (href: string) => inLang(href, lang),
});
export type Speech = ReturnType<typeof make>;
export const SPEECH: Record<Lang, Speech> = { en: make("en"), id: make("id") };
