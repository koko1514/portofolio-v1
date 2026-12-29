import Toolbox from "@/components/project/Toolbox";

export default function Tools({ first }: { first?: string }) {
  return (
    <>
      <h3>What I work with</h3>
      <p className="tools-hint">Pick a tool to see the projects I used it in.</p>
      <Toolbox first={first} />
    </>
  );
}
