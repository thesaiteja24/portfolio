/* Wires and the dots of light that ride along them. */
import { loopFor, timing, tones, type Tone } from "./config";

export type WireShape = { d: string; step: number; tone: Tone };

export function Wires({ wires }: { wires: WireShape[] }) {
  return wires.map((w, i) => <path key={i} d={w.d} fill="none" stroke="var(--wire)" strokeWidth="1" />);
}

/** A dot that crosses one wire during its turn in the loop. */
function Dot({ wire, loop }: { wire: WireShape; loop: number }) {
  const from = (wire.step * timing.gap) / loop;
  const to = Math.min((wire.step * timing.gap + timing.hop) / loop, 0.999);
  return (
    <g className="net-light" opacity="0">
      <circle r="5.5" fill={tones[wire.tone]} opacity="0.25" />
      <circle r="2.5" fill={tones[wire.tone]} />
      <animateMotion dur={`${loop}s`} repeatCount="indefinite" path={wire.d} calcMode="linear" keyPoints="0;0;1;1" keyTimes={`0;${from};${to};1`} />
      <animate attributeName="opacity" dur={`${loop}s`} repeatCount="indefinite" calcMode="discrete" values="0;1;0" keyTimes={`0;${from};${to}`} />
    </g>
  );
}

export function Lights({ wires }: { wires: WireShape[] }) {
  const loop = loopFor(wires.map((w) => w.step));
  return wires.map((w, i) => <Dot key={i} wire={w} loop={loop} />);
}
