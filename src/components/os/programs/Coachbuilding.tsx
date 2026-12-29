import Link from "next/link";
import Icon from "@/components/Icon";
import Screenshots from "@/components/project/Screenshots";
import { COACHBUILDING_DEMO_URL, projectBySlug } from "@/lib/data";

export default function Coachbuilding() {
  return (
    <>
      <Screenshots
        shots={projectBySlug("coachbuilding")!.shots!}
        sizes="(max-width: 760px) 100vw, 600px"
      />
      <h3>An ERP for a truck body manufacturer</h3>
      <p>
        A web system to manage operations, inventory, and production. It was a four-semester group
        project at Institut Teknologi Harapan Bangsa, and I built the web application and its
        connection to Odoo.
      </p>
      <div className="actions">
        <Link href="/projects/coachbuilding">
          <Icon name="page" />
          Read the project
        </Link>
        <a href={COACHBUILDING_DEMO_URL} target="_blank">
          <Icon name="desktop" />
          Live demo
        </a>
      </div>
    </>
  );
}
