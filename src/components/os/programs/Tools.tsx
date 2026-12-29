import Toolbox from "@/components/project/Toolbox";
import { useSpeech } from "@/lib/use-speech";

export default function Tools({ first }: { first?: string }) {
  const { t } = useSpeech();
  return (
    <>
      <h3>{t.workWith}</h3>
      <p className="tools-hint">{t.pickTool}</p>
      <Toolbox first={first} />
    </>
  );
}
