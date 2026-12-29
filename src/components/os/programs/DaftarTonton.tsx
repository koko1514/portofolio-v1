import Link from "next/link";
import Icon from "@/components/Icon";
import Screenshots from "@/components/project/Screenshots";
import { DAFTAR_TONTON_URL, projectBySlug } from "@/lib/data";

export default function DaftarTonton() {
  return (
    <div className="two">
      <Screenshots
        shots={projectBySlug("daftar-tonton")!.shots!}
        sizes="(max-width: 760px) 100vw, 420px"
      />
      <div>
        <h3>It remembers the minute you stopped</h3>
        <p>
          A Windows app for tracking movies and series. It groups titles by country, backs up your
          list every week, and keeps all of it on your own computer.
        </p>
        <p>
          I defined the problem, chose the features, and directed the development, with Claude as an
          AI coding assistant.
        </p>
        <div className="actions">
          <Link href="/projects/daftar-tonton">
            <Icon name="page" />
            Read the project
          </Link>
          <a href={DAFTAR_TONTON_URL} target="_blank">
            <Icon name="github" />
            See it on GitHub
          </a>
        </div>
      </div>
    </div>
  );
}
