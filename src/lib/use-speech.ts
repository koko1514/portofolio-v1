import { usePathname } from "next/navigation";
import { langOf } from "./lang";
import { SPEECH } from "./speech";

/** The language of the page that is open. */
export const useSpeech = () => SPEECH[langOf(usePathname())];
