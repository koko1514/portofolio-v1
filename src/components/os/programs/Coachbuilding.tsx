import Image from "next/image";
import Link from "next/link";
import Icon from "@/components/Icon";
import { coachbuildingShot } from "@/lib/data";

export default function Coachbuilding() {
  return (
    <>
      <Image
        className="shot"
        src={coachbuildingShot.src}
        alt={coachbuildingShot.alt}
        width={1755}
        height={995}
        sizes="(max-width: 760px) 100vw, 600px"
      />
      <h3>An ERP for a coachbuilding company</h3>
      <p>
        A web system to manage operations, inventory, and production. It was a major coursework
        project at Institut Teknologi Harapan Bangsa, built with Next.js, TypeScript, Odoo, and
        PostgreSQL.
      </p>
      <div className="actions">
        <Link href="/projects/coachbuilding">
          <Icon name="page" />
          Read the project
        </Link>
      </div>
    </>
  );
}
