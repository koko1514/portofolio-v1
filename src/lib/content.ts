import {
  certificates,
  experience,
  person,
  projects,
  publication,
  toolGroups,
  type Project,
} from "./data";
import {
  certificatesId,
  experienceId,
  factLabels,
  personId,
  projectWords,
  publicationAbout,
  toolGroupNames,
  toolNotes,
} from "./data.id";
import type { Lang } from "./lang";

// Everything in data.ts, in both languages.

const en = { person, experience, projects, toolGroups, publication, certificates };
export type Content = typeof en;

function must<T>(value: T | undefined, what: string): T {
  if (value === undefined) throw new Error(`No Indonesian words for ${what}, see lib/data.id.ts`);
  return value;
}
function same(a: unknown[] = [], b: unknown[] = [], what: string) {
  if (a.length !== b.length)
    throw new Error(`${what} has ${a.length} parts in English and ${b.length} in Indonesian`);
}

function translate(project: Project): Project {
  const { slug } = project;
  const { shots, link, facts, ...words } = projectWords[slug];
  same(project.shots, shots, `${slug}: pictures`);
  same(project.sections, words.sections, `${slug}: sections`);
  project.sections.forEach((s, i) => same(s.body, words.sections[i].body, `${slug}: ${s.heading}`));
  return {
    ...project,
    ...words,
    shots: project.shots?.map((shot, i) => ({ ...shot, alt: shots[i] })),
    link: project.link && { ...project.link, label: must(link, `${slug}: link`) },
    facts: project.facts.map(({ label, value, tools }) => ({
      label: must(factLabels[label], label),
      value: tools ? value : must(facts[label], `${slug}: ${label}`),
      tools,
    })),
  };
}

same(experience, experienceId, "experience");
experience.forEach((job, i) => same(job.work, experienceId[i].work, job.role));
same(certificates, certificatesId, "certificates");

const id: Content = {
  person: { ...person, ...personId },
  experience: experienceId,
  projects: projects.map(translate),
  toolGroups: toolGroups.map((group) => ({
    name: must(toolGroupNames[group.name], group.name),
    tools: group.tools.map((tool) =>
      tool.note ? { ...tool, note: must(toolNotes[tool.name], tool.name) } : tool,
    ),
  })),
  publication: { ...publication, about: publicationAbout },
  certificates: certificates.map((c, i) => ({ ...c, ...certificatesId[i] })),
};

export const CONTENT: Record<Lang, Content> = { en, id };
export const projectIn = (lang: Lang, slug: string) =>
  CONTENT[lang].projects.find((p) => p.slug === slug);
