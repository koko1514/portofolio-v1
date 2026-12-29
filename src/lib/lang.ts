// English lives at the root of the site, Indonesian under /id. The address alone decides which one a page speaks.

export type Lang = "en" | "id";
export const LANGS: Lang[] = ["en", "id"];
export const LANG_NAMES: Record<Lang, string> = { en: "English", id: "Bahasa Indonesia" };
/** Where the browser keeps the language the visitor picked. */
export const LANG_KEY = "lang";

export const langOf = (path: string): Lang => (/^\/id(\/|$)/.test(path) ? "id" : "en");

/** The same address in a language: "/projects" and "/id/projects", "/#about" and "/id#about". */
export function inLang(href: string, lang: Lang) {
  const plain = href.replace(/^\/id(?=[/#]|$)/, "") || "/";
  const path = plain.startsWith("/") ? plain : `/${plain}`;
  return lang === "en" ? path : `/id${path === "/" ? "" : path.replace(/^\/#/, "#")}`;
}

export const isHome = (path: string) => inLang(path, "en") === "/";

/** One decimal, with the point or comma of the language. */
export const decimal = (n: number, lang: Lang) =>
  lang === "en" ? n.toFixed(1) : n.toFixed(1).replace(".", ",");

/** Runs before the page is drawn: marks the language, and takes a returning visitor to the one they picked. */
export const langScript = `(function(){var p=location.pathname;try{if(p==="/"&&localStorage.getItem("${LANG_KEY}")==="id"){location.replace("/id"+location.search+location.hash);return}}catch(e){}if(/^\\/id(\\/|$)/.test(p))document.documentElement.lang="id"})()`;
