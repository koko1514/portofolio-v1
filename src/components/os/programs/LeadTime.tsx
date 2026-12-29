import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/Icon";
import { useTween } from "@/components/project/use-tween";
import { projectIn } from "@/lib/content";
import { DASHBOARD_URL } from "@/lib/data";
import { decimal } from "@/lib/lang";
import { useSpeech } from "@/lib/use-speech";

const rolls = Array.from({ length: 33 }, (_, i) => i);

export default function LeadTime() {
  const { t, lang, to } = useSpeech();
  const words = t.os.leadTime;
  const [simulated, setSimulated] = useState(false);
  const days = useTween(simulated ? 7.1 : 12.8);
  return (
    <div className="two">
      <div>
        <div className={simulated ? "glass is-simulated" : "glass"}>
          <div>
            <span>{words.median}</span>
            <span className="glass-tag">{simulated ? words.simulated : words.actual}</span>
          </div>
          <b>{decimal(days, lang)}</b> {t.days}
          <div className="rolls" aria-hidden="true">
            {rolls.map((i) => (
              <u key={i} className={i < Math.round(days / 0.4) ? "is-full" : undefined} />
            ))}
          </div>
          {simulated ? words.confirmed : words.waiting}
        </div>
        <div className="choice" role="group" aria-label={t.scenario}>
          <button aria-pressed={!simulated} onClick={() => setSimulated(false)}>
            <Icon name="clock" />
            {t.whatHappened}
          </button>
          <button aria-pressed={simulated} onClick={() => setSimulated(true)}>
            <Icon name="calendar" />
            {t.threeDayRule}
          </button>
        </div>
      </div>
      <div>
        <h3>{projectIn(lang, "lead-time")!.title}</h3>
        {words.body.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <div className="actions">
          <Link href={to("/projects/lead-time")}>
            <Icon name="page" />
            {t.readProject}
          </Link>
          <a href={DASHBOARD_URL} target="_blank">
            <Icon name="chart" />
            {t.openDashboard}
          </a>
        </div>
      </div>
    </div>
  );
}
