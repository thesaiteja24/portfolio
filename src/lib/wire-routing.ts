/*
 * Right-angled wires on a dot grid. Each wire leaves and enters a card through the middle
 * of one of its four sides, goes around other cards, and shares a trunk with wires that
 * start or end at the same card. It stays out of a group it has no business in, and puts
 * each split in the middle of the open space.
 */
export const DOT = 20;

export type Dot = [col: number, row: number];
export type Rect = { x: number; y: number; w: number; h: number };
/** A framed group of cards. Wires with neither end among its members stay out. */
export type Zone = Rect & { members: string[] };
export type Side = "top" | "right" | "bottom" | "left";
export type Link = { from: string; to: string; fromSide?: Side; toSide?: Side; via?: Dot[] };

const sides: Side[] = ["right", "bottom", "left", "top"];
const step: Dot[] = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const cost = { move: 1, shared: 0.45, turn: 2.5, cross: 4, overlap: 40, mixedSide: 6 };
/** How far wires may stray outside the cards, in dots. */
const MARGIN = 3;
/** Room kept between a wire and a card it does not connect, in pixels. */
const CLEARANCE = 6;
/** Room kept between a wire and a group's frame, in pixels. */
export const FRAME_CLEARANCE = 13;

const within = (px: number, py: number, r: Rect, pad = 0) => px > r.x - pad && px < r.x + r.w + pad && py > r.y - pad && py < r.y + r.h + pad;

/** Whether a straight run from a to b passes through the rectangle. */
const hits = (a: Point, b: Point, r: Rect, pad = 0) =>
  Math.max(a[0], b[0]) > r.x - pad && Math.min(a[0], b[0]) < r.x + r.w + pad && Math.max(a[1], b[1]) > r.y - pad && Math.min(a[1], b[1]) < r.y + r.h + pad;

/** Whether a run goes alongside one of a frame's edges, close enough to blur into it. */
const hugs = (a: Point, b: Point, z: Rect) => {
  const flat = a[1] === b[1] ? 1 : 0, across = 1 - flat;
  const [near, far] = flat ? [z.y, z.y + z.h] : [z.x, z.x + z.w];
  const [start, end] = flat ? [z.x, z.x + z.w] : [z.y, z.y + z.h];
  const at = a[flat];
  return (Math.abs(at - near) < FRAME_CLEARANCE || Math.abs(at - far) < FRAME_CLEARANCE) && Math.max(a[across], b[across]) > start && Math.min(a[across], b[across]) < end;
};

type Point = [number, number];
type Used = { from: string; to: string };
type State = { col: number; row: number; dir: number; leg: number; g: number; f: number; prev?: State };

/** Small binary heap, lowest f first. */
function queue() {
  const items: State[] = [];
  const swap = (a: number, b: number) => ([items[a], items[b]] = [items[b], items[a]]);
  return {
    push(s: State) {
      items.push(s);
      for (let i = items.length - 1; i > 0 && items[(i - 1) >> 1].f > items[i].f; i = (i - 1) >> 1) swap(i, (i - 1) >> 1);
    },
    pop() {
      const top = items[0], last = items.pop();
      if (items.length && last) {
        items[0] = last;
        for (let i = 0; ; ) {
          let m = i;
          for (const c of [2 * i + 1, 2 * i + 2]) if (c < items.length && items[c].f < items[m].f) m = c;
          if (m === i) break;
          swap(i, m);
          i = m;
        }
      }
      return top;
    },
  };
}

/** The point on a card's edge where a wire heading in `dir` from its centre leaves it. */
const edge = (r: Rect, dir: number): [number, number] => [r.x + r.w / 2 + (step[dir][0] * r.w) / 2, r.y + r.h / 2 + (step[dir][1] * r.h) / 2];

/** Cards are given in pixels and must be centred on dots. Returns one list of corners per link. */
export function routeWires(cards: Record<string, Rect>, links: Link[], zones: Zone[] = []): Point[][] {
  const rects = [...Object.values(cards), ...zones];
  const low = (v: number) => Math.floor(v / DOT) - MARGIN, high = (v: number) => Math.ceil(v / DOT) + MARGIN;
  const minCol = low(Math.min(...rects.map((r) => r.x))), maxCol = high(Math.max(...rects.map((r) => r.x + r.w)));
  const minRow = low(Math.min(...rects.map((r) => r.y))), maxRow = high(Math.max(...rects.map((r) => r.y + r.h)));
  /** Wires already on each dot-to-dot segment, and the directions each card side is used in. */
  const segments = new Map<string, Used[]>();
  const dots = new Map<string, { used: Used; horizontal: boolean }[]>();
  const ports = new Map<string, "in" | "out">();
  const segment = (c: number, r: number, dir: number) => (dir < 2 ? `${c},${r},${dir}` : `${c + step[dir][0]},${r + step[dir][1]},${dir - 2}`);

  const routes = links.map((link) => {
    const from = cards[link.from], to = cards[link.to];
    if (!from || !to) throw new Error(`Wire ${link.from} → ${link.to} names a card that does not exist`);
    const centre = (r: Rect): Dot => [(r.x + r.w / 2) / DOT, (r.y + r.h / 2) / DOT];
    const stops = [...(link.via ?? []), centre(to)];
    const start = centre(from);
    const related = (u: Used) => u.from === link.from || u.to === link.to;
    const foreign = zones.filter((z) => !z.members.includes(link.from) && !z.members.includes(link.to));
    const estimate = (col: number, row: number, leg: number) => {
      let total = 0;
      let at: Dot = [col, row];
      for (const s of stops.slice(leg)) {
        total += Math.abs(s[0] - at[0]) + Math.abs(s[1] - at[1]);
        at = s;
      }
      return total * cost.shared;
    };
    const open = queue();
    const best = new Map<string, number>();
    open.push({ col: start[0], row: start[1], dir: -1, leg: 0, g: 0, f: 0 });

    let goal: State | undefined;
    for (let s = open.pop(); s; s = open.pop()) {
      if (s.leg === stops.length) {
        goal = s;
        break;
      }
      const px = s.col * DOT, py = s.row * DOT;
      for (let dir = 0; dir < 4; dir++) {
        const turning = s.dir >= 0 && dir !== s.dir;
        // No doubling back, and no bends inside a card.
        if (s.dir >= 0 && dir === (s.dir + 2) % 4) continue;
        if (turning && (within(px, py, from) || within(px, py, to))) continue;
        if (s.dir < 0 && link.fromSide && sides[dir] !== link.fromSide) continue;
        const col = s.col + step[dir][0], row = s.row + step[dir][1];
        if (col < minCol || col > maxCol || row < minRow || row > maxRow) continue;
        const x = col * DOT, y = row * DOT;
        if (Object.entries(cards).some(([id, r]) => id !== link.from && id !== link.to && within(x, y, r, CLEARANCE))) continue;
        if (foreign.some((z) => within(x, y, z, FRAME_CLEARANCE))) continue;
        // Once outside the card it started at, a wire may not go back through it.
        if (within(x, y, from) && !within(px, py, from)) continue;
        const arriving = within(x, y, to) && !within(px, py, to);
        if (arriving && link.toSide && sides[(dir + 2) % 4] !== link.toSide) continue;

        const onSegment = segments.get(segment(s.col, s.row, dir)) ?? [];
        let g = s.g + (onSegment.some(related) ? cost.shared : cost.move);
        if (onSegment.some((u) => !related(u))) g += cost.overlap;
        if (turning) g += cost.turn;
        if (zones.some((z) => hugs([px, py], [x, y], z))) g += cost.overlap;
        if ((dots.get(`${col},${row}`) ?? []).some((d) => !related(d.used) && d.horizontal !== (dir % 2 === 0))) g += cost.cross;
        if (s.dir < 0 && ports.get(`${link.from}:${dir}`) === "in") g += cost.mixedSide;
        if (arriving && ports.get(`${link.to}:${(dir + 2) % 4}`) === "out") g += cost.mixedSide;

        let leg = s.leg;
        while (leg < stops.length && col === stops[leg][0] && row === stops[leg][1]) leg++;
        const key = `${col},${row},${dir},${leg}`;
        if (g >= (best.get(key) ?? Infinity)) continue;
        best.set(key, g);
        open.push({ col, row, dir, leg, g, f: g + estimate(col, row, leg), prev: s });
      }
    }
    if (!goal) throw new Error(`No path for wire ${link.from} → ${link.to}; move a card or add a via point`);

    const path: State[] = [];
    for (let s: State | undefined = goal; s; s = s.prev) path.unshift(s);
    const used = { from: link.from, to: link.to };
    path.slice(1).forEach((s, i) => {
      const a = path[i];
      const key = segment(a.col, a.row, s.dir);
      segments.set(key, [...(segments.get(key) ?? []), used]);
      for (const p of [a, s]) {
        const at = `${p.col},${p.row}`;
        dots.set(at, [...(dots.get(at) ?? []), { used, horizontal: s.dir % 2 === 0 }]);
      }
    });
    const first = path[1].dir, last = goal.dir;
    ports.set(`${link.from}:${first}`, "out");
    ports.set(`${link.to}:${(last + 2) % 4}`, "in");

    const corners = path.filter((s, i) => i > 0 && i < path.length - 1 && path[i + 1].dir !== s.dir).map((s): Point => [s.col * DOT, s.row * DOT]);
    return [edge(from, first), ...corners, edge(to, (last + 2) % 4)];
  });

  // The search only finds a short path. Now move each split to the middle of its open space.
  links.forEach((link, i) => {
    if (!link.via) centre(routes[i], link);
  });
  return routes;

  /**
   * In a path that steps across, over and across again, slides the middle run halfway between
   * its two ends. A wire leaving a group splits outside the frame.
   */
  function centre(points: Point[], link: Link) {
    const related = (other: Link) => other.from === link.from || other.to === link.to;
    for (let i = 1; i + 2 < points.length; i++) {
      const [a, b, c, d] = points.slice(i - 1, i + 3);
      const axis = a[1] === b[1] ? 0 : 1;
      // Only a step, not a U-turn.
      if (Math.sign(b[axis] - a[axis]) !== Math.sign(d[axis] - c[axis])) continue;
      let low = Math.min(a[axis], d[axis]), high = Math.max(a[axis], d[axis]);
      for (const z of zones) {
        const start = axis ? z.y : z.x, end = start + (axis ? z.h : z.w);
        const holdsLow = z.members.includes(a[axis] < d[axis] ? link.from : link.to);
        const holdsHigh = z.members.includes(a[axis] < d[axis] ? link.to : link.from);
        if (holdsLow && !holdsHigh && end > low && end < high) low = end;
        if (holdsHigh && !holdsLow && start > low && start < high) high = start;
      }
      const middle = (low + high) / 2;
      const candidates: number[] = [];
      for (let v = Math.ceil(low / DOT) * DOT; v <= high; v += DOT) if (v > low && v < high) candidates.push(v);
      candidates.sort((x, y) => Math.abs(x - middle) - Math.abs(y - middle));

      const fits = (v: number) => {
        const move = (p: Point): Point => (axis ? [p[0], v] : [v, p[1]]);
        const runs: [Point, Point][] = [[a, move(b)], [move(b), move(c)], [move(c), d]];
        return runs.every(([p, q], n) => {
          const cardInWay = Object.entries(cards).some(([id, r]) => {
            // The first and last runs start and end on their own cards.
            if ((id === link.from && n === 0) || (id === link.to && n === 2)) return false;
            return hits(p, q, r, CLEARANCE);
          });
          const zoneInWay = zones.some((z) => hugs(p, q, z) || (!z.members.includes(link.from) && !z.members.includes(link.to) && hits(p, q, z, FRAME_CLEARANCE)));
          const onTop = links.some((other, j) =>
            !related(other) && routes[j].slice(1).some((t, k) => {
              const s = routes[j][k];
              const line = p[0] === q[0] ? 0 : 1;
              const along = 1 - line;
              return s[line] === t[line] && s[line] === p[line] && Math.min(Math.max(p[along], q[along]), Math.max(s[along], t[along])) > Math.max(Math.min(p[along], q[along]), Math.min(s[along], t[along]));
            }),
          );
          return !cardInWay && !zoneInWay && !onTop;
        });
      };
      const v = candidates.find(fits);
      if (v === undefined) continue;
      b[axis] = v;
      c[axis] = v;
    }
  }
}
