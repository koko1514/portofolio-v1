import "./disk.css";

/** A floppy disk with the project's name on it. Decoration: the name is always written next to it as well. */
export default function Disk({ label, color }: { label: string; color: string }) {
  return (
    <div className="disk" style={{ "--c": color } as React.CSSProperties} aria-hidden="true">
      <span>{label}</span>
      <i />
    </div>
  );
}
