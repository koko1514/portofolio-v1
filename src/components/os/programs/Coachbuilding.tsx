import Link from "next/link";
import Icon from "@/components/Icon";
import Screenshots from "@/components/project/Screenshots";
import { projectIn } from "@/lib/content";
import { COACHBUILDING_DEMO_URL } from "@/lib/data";
import { useSpeech } from "@/lib/use-speech";

export default function Coachbuilding() {
  const { t, lang, to } = useSpeech();
  const { shots, title } = projectIn(lang, "coachbuilding")!;
  return (
    <>
      <Screenshots shots={shots!} sizes="(max-width: 760px) 100vw, 600px" />
      <h3>{title}</h3>
      <p>{t.os.erp}</p>
      <div className="actions">
        <Link href={to("/projects/coachbuilding")}>
          <Icon name="page" />
          {t.readProject}
        </Link>
        <a href={COACHBUILDING_DEMO_URL} target="_blank">
          <Icon name="desktop" />
          {t.liveDemo}
        </a>
      </div>
    </>
  );
}
