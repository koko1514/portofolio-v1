import { certificates, publication } from "@/lib/data";
import "./credentials.css";

/** The article I co-wrote and the certificates that fit my work. */
export default function Credentials() {
  return (
    <div className="credentials">
      <section>
        <h3>Published paper</h3>
        <p>
          <a href={publication.href} target="_blank" lang="id">
            {publication.title}
          </a>
        </p>
        <p>{publication.about}</p>
        <p>{publication.journal}</p>
      </section>
      <section>
        <h3>Certificates</h3>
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
      </section>
    </div>
  );
}
