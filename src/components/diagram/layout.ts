/* Turns a diagram's data into positions for one screen size. Pure, so it can be tested. */
import { DOT, routeWires, type Dot, type Rect, type Side } from "../../lib/wire-routing.ts";
import type { IconName, Tone } from "./config.ts";

export type Screen = "wide" | "tall";

/** `wide` and `tall` are [column, row] in dots: the card's centre on each screen size. */
export type CardData = { label: string; icon: IconName; wide: Dot; tall: Dot; tone?: Tone; /** An app: icon and name, no box. */ device?: boolean };
/** `"api"` picks the side for you; `"api.right"` fixes it. */
type End<Id extends string> = Id | `${Id}.${Side}`;
export type WireData<Id extends string> = {
  from: End<Id>;
  to: End<Id>;
  /** Wires with the same number light up together, in order. */
  step: number;
  tone: Tone;
  /** Dots the wire must pass through, for the rare path you want to steer. */
  via?: Partial<Record<Screen, Dot[]>>;
};
export type DiagramData<Id extends string = string> = {
  id: string;
  /** Read out to screen readers. */
  summary: string;
  cards: Record<Id, CardData>;
  groups: { label: string; icon: IconName; members: NoInfer<Id>[] }[];
  wires: WireData<NoInfer<Id>>[];
};

/** Checks card names in wires and groups against the cards, at compile time. */
export const defineDiagram = <Id extends string>(data: DiagramData<Id>) => data;

const size = (card: CardData, screen: Screen) => (!card.device ? { w: screen === "wide" ? 88 : 100, h: 66 } : screen === "wide" ? { w: 120, h: 36 } : { w: 80, h: 64 });
const padding = { wide: { x: 24, top: 28, bottom: 20 }, tall: { x: 10, top: 28, bottom: 18 } };
const path = (points: [number, number][]) => points.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("");

export function layoutDiagram(data: DiagramData, screen: Screen) {
  const rects: Record<string, Rect> = Object.fromEntries(
    Object.entries(data.cards).map(([id, card]) => {
      const { w, h } = size(card, screen);
      return [id, { x: card[screen][0] * DOT - w / 2, y: card[screen][1] * DOT - h / 2, w, h }];
    }),
  );
  const pad = padding[screen];
  const groups = data.groups.map((group) => {
    const inside = group.members.map((id) => rects[id]);
    const x = Math.min(...inside.map((r) => r.x)) - pad.x, y = Math.min(...inside.map((r) => r.y)) - pad.top;
    return { ...group, x, y, w: Math.max(...inside.map((r) => r.x + r.w)) + pad.x - x, h: Math.max(...inside.map((r) => r.y + r.h)) + pad.bottom - y };
  });

  const links = data.wires.map((wire) => {
    const [from, fromSide] = wire.from.split(".") as [string, Side?];
    const [to, toSide] = wire.to.split(".") as [string, Side?];
    return { from, to, fromSide, toSide, via: wire.via?.[screen] };
  });
  const points = routeWires(rects, links, groups);
  const wires = data.wires.map((w, i) => ({ d: path(points[i]), points: points[i], step: w.step, tone: w.tone, from: links[i].from, to: links[i].to }));

  // The canvas grows to fit whatever is on it.
  const xs = [...Object.values(rects), ...groups].flatMap((r) => [r.x, r.x + r.w]).concat(points.flat().map((p) => p[0]));
  const ys = [...Object.values(rects), ...groups].flatMap((r) => [r.y, r.y + r.h]).concat(points.flat().map((p) => p[1]));
  const edge = 14;
  const x = Math.min(...xs) - edge, y = Math.min(...ys) - edge;
  const view: [number, number, number, number] = [x, y, Math.max(...xs) + edge - x, Math.max(...ys) + edge - y];
  return { rects, groups, wires, view };
}
