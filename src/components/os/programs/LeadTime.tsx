import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/Icon";
import { useTween } from "@/components/project/use-tween";
import { DASHBOARD_URL } from "@/lib/data";

const rolls = Array.from({ length: 33 }, (_, i) => i);

export default function LeadTime() {
  const [simulated, setSimulated] = useState(false);
  const days = useTween(simulated ? 7.1 : 12.8);
  return (
    <div className="two">
      <div>
        <div className={simulated ? "glass is-simulated" : "glass"}>
          <div>
            <span>Median lead time</span>
            <span className="glass-tag">{simulated ? "Simulated" : "Actual"}</span>
          </div>
          <b>{days.toFixed(1)}</b> days
          <div className="rolls" aria-hidden="true">
            {rolls.map((i) => (
              <u key={i} className={i < Math.round(days / 0.4) ? "is-full" : undefined} />
            ))}
          </div>
          {simulated ? "Every order confirmed within 3 days" : "Rolls of fabric, waiting for a yes"}
        </div>
        <div className="choice" role="group" aria-label="Scenario">
          <button aria-pressed={!simulated} onClick={() => setSimulated(false)}>
            <Icon name="clock" />
            What happened
          </button>
          <button aria-pressed={simulated} onClick={() => setSimulated(true)}>
            <Icon name="calendar" />
            3-day rule
          </button>
        </div>
      </div>
      <div>
        <h3>Where textile orders wait</h3>
        <p>
          96.8% of the waiting time before production passed before the sales order was confirmed.
          And 204 of the 224 late orders were shipped in stages.
        </p>
        <p>
          The 3-day rule asks what would change if every order were confirmed within three days. It
          is a simulation, not a production result.
        </p>
        <div className="actions">
          <Link href="/projects/lead-time">
            <Icon name="page" />
            Read the project
          </Link>
          <a href={DASHBOARD_URL} target="_blank">
            <Icon name="chart" />
            Open the dashboard
          </a>
        </div>
      </div>
    </div>
  );
}
