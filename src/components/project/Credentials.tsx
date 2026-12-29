import { CERTIFICATES_URL } from "@/lib/data";
import type { Lang } from "@/lib/lang";
import { SPEECH } from "@/lib/speech";
import "./credentials.css";

/** The article I co-wrote and the certificates that fit my work. */
export default function Credentials({ lang }: { lang: Lang }) {
  const { t, publication, certificates } = SPEECH[lang];
  return (
    <div className="credentials">
      <section>
        <h3>{t.paper}</h3>
        <p>
          <a href={publication.href} target="_blank" lang="id">
            {publication.title}
          </a>
        </p>
        <p>{publication.about}</p>
        <p>{publication.journal}</p>
      </section>
      <section>
        <h3>{t.certificates}</h3>
        <ul>
          {certificates.map((c) => (
            <li key={c.name}>
              <b>{c.name}</b>
              <span>
                {c.from}, {c.when}
              </span>
            </li>
          ))}
        </ul>
        <p className="credentials-all">
          <a href={CERTIFICATES_URL} target="_blank">
            {t.allCertificates}
          </a>
        </p>
      </section>
    </div>
  );
}
