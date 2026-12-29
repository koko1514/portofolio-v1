import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import Credentials from "@/components/project/Credentials";
import { dither, portraitCrop } from "@/lib/pixels";
import { useSpeech } from "@/lib/use-speech";

export default function About({ onMusic }: { onMusic: () => void }) {
  const { t, lang, person, experience } = useSpeech();
  const dots = useRef<HTMLCanvasElement>(null);
  const real = useRef<HTMLCanvasElement>(null);
  const [photo, setPhoto] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      const crop = portraitCrop(img);
      const pixels = dither(img, crop, 178, 210, ["ink", "brown", "red", "orange", "cream"], 1.15);
      dots.current?.getContext("2d")!.drawImage(pixels, 0, 0);
      real.current?.getContext("2d")!.drawImage(img, ...crop, 0, 0, 534, 630);
    };
    img.src = "/img/portrait.webp";
    return () => {
      img.onload = null;
    };
  }, []);

  return (
    <div className="two about">
      <div>
        <div
          className={photo ? "portrait is-photo" : "portrait"}
          role="img"
          aria-label={t.os.portrait(person.name)}
        >
          <canvas ref={dots} width="178" height="210" />
          <canvas ref={real} width="534" height="630" />
        </div>
        <div className="actions">
          <button className="quiet" onClick={() => setPhoto(!photo)}>
            <Icon name={photo ? "pixels" : "photo"} />
            {photo ? t.os.toPixels : t.os.toPhoto}
          </button>
        </div>
      </div>
      <div>
        <h3>{t.hello}</h3>
        <p>{person.intro}</p>
        <p>{t.outsideWork}</p>
        <div className="actions">
          <a href={person.linkedin} target="_blank">
            <Icon name="linkedin" />
            {t.linkedIn}
          </a>
          <a href={`mailto:${person.email}`}>
            <Icon name="mail" />
            {t.emailMe}
          </a>
          <button className="quiet" onClick={onMusic}>
            <Icon name="record" />
            {t.os.openMusic}
          </button>
        </div>
        <ul className="experience">
          {experience.map((e) => (
            <li key={e.role + e.period}>
              <b>{e.role}</b>
              <span>{e.place}</span>
              <span>{e.period}</span>
              {e.work && (
                <ul>
                  {e.work.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
        <Credentials lang={lang} />
      </div>
    </div>
  );
}
