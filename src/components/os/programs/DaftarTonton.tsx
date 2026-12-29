import Link from "next/link";
import Icon from "@/components/Icon";
import Screenshots from "@/components/project/Screenshots";
import { projectIn } from "@/lib/content";
import { DAFTAR_TONTON_URL } from "@/lib/data";
import { useSpeech } from "@/lib/use-speech";

export default function DaftarTonton() {
  const { t, lang, to } = useSpeech();
  const { shots, title } = projectIn(lang, "daftar-tonton")!;
  return (
    <div className="two">
      <Screenshots shots={shots!} sizes="(max-width: 760px) 100vw, 420px" />
      <div>
        <h3>{title}</h3>
        {t.os.tonton.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <div className="actions">
          <Link href={to("/projects/daftar-tonton")}>
            <Icon name="page" />
            {t.readProject}
          </Link>
          <a href={DAFTAR_TONTON_URL} target="_blank">
            <Icon name="github" />
            {t.onGitHub}
          </a>
        </div>
      </div>
    </div>
  );
}
