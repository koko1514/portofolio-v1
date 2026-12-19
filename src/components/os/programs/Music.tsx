import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Icon from "@/components/Icon";
import { deck } from "@/lib/deck";
import { PIXEL } from "@/lib/fonts";
import { PALETTE } from "@/lib/palette";

const PADS = [
  ["Stab", "#f2a541", "stab"],
  ["Laser", "#e8613c", "laser"],
  ["Toms", "#57b3a6", "drum"],
  ["Sparkle", "#f09aa6", "sparkle"],
] as const;

function drawRecord(x: CanvasRenderingContext2D, angle: number) {
  const disc = (r: number, fill: string) => {
    x.fillStyle = fill;
    x.beginPath();
    x.arc(0, 0, r, 0, 7);
    x.fill();
  };
  x.clearRect(0, 0, 120, 120);
  x.save();
  x.translate(60, 60);
  disc(59, PALETTE.ink);
  x.strokeStyle = "#3b3180";
  for (const r of [52, 46, 40, 34, 28]) {
    x.beginPath();
    x.arc(0, 0, r, 0, 7);
    x.stroke();
  }
  x.rotate(angle);
  x.fillStyle = "#6a5cc0";
  for (const a of [0, Math.PI]) {
    x.beginPath();
    x.moveTo(0, 0);
    x.arc(0, 0, 56, a - 0.13, a + 0.13);
    x.fill();
  }
  disc(23, PALETTE.pink);
  x.fillStyle = PALETTE.ink;
  x.font = `19px ${PIXEL}`;
  x.textAlign = "center";
  x.fillText("Aiko", 0, -6);
  x.fillRect(-12, 11, 24, 2);
  disc(3, PALETTE.cream);
  x.restore();
}

/** Pointer angle around the middle of the record, in radians. */
function angleAt(e: React.PointerEvent) {
  const r = e.currentTarget.getBoundingClientRect();
  return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2);
}

export default function Music() {
  const record = useRef<HTMLCanvasElement>(null);
  const status = useSyncExternalStore(deck.subscribe, deck.status, () => "off");
  const [mix, setMix] = useState(() => deck.mix * 100);

  useEffect(() => {
    const ctx = record.current!.getContext("2d")!;
    let id = requestAnimationFrame(function loop(now) {
      id = requestAnimationFrame(loop);
      deck.tick(now);
      drawRecord(ctx, deck.angle);
    });
    return () => {
      cancelAnimationFrame(id);
      deck.release();
    };
  }, []);

  return (
    <div className="two">
      <canvas
        ref={record}
        className="record"
        width="120"
        height="120"
        role="img"
        aria-label="Record. Drag it to scratch."
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          deck.grab(angleAt(e), e.timeStamp);
        }}
        onPointerMove={(e) => deck.drag(angleAt(e), e.timeStamp)}
        onPointerUp={deck.release}
        onPointerCancel={deck.release}
      />
      <div>
        <h3>Grab the record</h3>
        <p>
          Drag it back and forth to scratch. The music is made live in your browser, with no audio
          file.
        </p>
        <div className="actions">
          <button className="play" onClick={deck.toggle}>
            <Icon name={status === "on" ? "pause" : "play"} />
            {status === "loading" ? "Warming up" : status === "on" ? "Pause" : "Play"}
          </button>
        </div>
        <label className="mix">
          <span>Drums</span>
          <span>Chords</span>
          <input
            type="range"
            min="0"
            max="100"
            value={mix}
            aria-label="Mix between drums and chords"
            onChange={(e) => {
              setMix(Number(e.target.value));
              deck.setMix(Number(e.target.value) / 100);
            }}
          />
        </label>
        <div className="pads">
          {PADS.map(([name, color, icon], i) => (
            <button
              key={name}
              style={{ "--c": color } as React.CSSProperties}
              onClick={() => deck.hit(i)}
            >
              <Icon name={icon} />
              {name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
