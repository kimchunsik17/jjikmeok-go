import { FIXED, H, ITEMS, roomAt, W, type ItemId, type Kind, type Layout } from "@/data/robot";
import type { Thing } from "@/lib/robot";
import { I } from "./art";

type Ctx = CanvasRenderingContext2D;
/** 겹치는 순서를 정하기 위한 물건 하나의 바닥 범위 */
interface Part {
  x: number;
  y: number;
  X: number;
  Y: number;
  d: () => void;
}
export interface Scene {
  x: number;
  y: number;
  angle: number;
  load: number;
  brain?: string;
  things: Thing[];
  taken: Set<number>;
  view?: number[];
  map?: Set<number>;
  trail?: [number, number][];
  sel?: ItemId;
  calm: boolean;
}

/* ---------- 집: 같은 두께의 선으로 그린 비스듬한 그림 ---------- */
export const TW = 35,
  TH = 17.5,
  OX = 390,
  OY = 96,
  CW = 920,
  CH = 570,
  P = (x: number, y: number, z = 0): [number, number] => [OX + (x - y) * TW, OY + (x + y) * TH - z];
function poly(c: Ctx, ps: [number, number][], f: string | 0, w = 2.6) {
  c.beginPath();
  ps.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
  c.closePath();
  if (f) {
    c.fillStyle = f;
    c.fill();
  }
  if (w) {
    c.lineWidth = w;
    c.strokeStyle = I;
    c.stroke();
  }
}
function box(c: Ctx, x: number, y: number, w: number, d: number, z: number, h: number, top: string, side: string, w2?: number) {
  const t = z + h;
  poly(c, [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, t), P(x, y + d, t)], side, w2);
  poly(c, [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, t), P(x + w, y, t)], side, w2);
  poly(c, [P(x, y, t), P(x + w, y, t), P(x + w, y + d, t), P(x, y + d, t)], top, w2);
}
const LOOK: Record<Kind, (c: Ctx, x: number, y: number, w: number, h: number) => void> = {
  wall: (c, x, y, w, h) => {
    // 한 칸 두께의 벽은 조금 얇게 그린다
    const dx = w < 2 && h > 1 ? 0.2 : 0;
    const dy = h < 2 && w > 1 ? 0.2 : 0;
    box(c, x + dx, y + dy, w - dx * 2, h - dy * 2, 0, 24, "#fff", "#efeafd");
  },
  fridge: (c, x, y) => box(c, x + 0.1, y + 0.1, 0.8, 0.8, 0, 58, "#fff", "#dfeaf5"),
  counter: (c, x, y, w) => box(c, x, y + 0.08, w, 0.8, 0, 26, "#fff", "#bcdcff"),
  bed: (c, x, y, w, h) => {
    box(c, x + 0.06, y + 0.06, w - 0.12, h - 0.12, 0, 14, "#fff", "#fff");
    box(c, x + 0.8, y + 0.06, w - 0.86, h - 0.12, 14, 5, "#b7a5f5", "#9b86e6");
    box(c, x + 0.2, y + 0.3, 0.42, h - 0.6, 14, 5, "#ffe07a", "#ffcf33");
  },
  sofa: (c, x, y, w) => {
    box(c, x + 0.06, y + 0.06, w - 0.12, 0.3, 0, 32, "#ff8f6b", "#f27650");
    box(c, x + 0.06, y + 0.36, w - 0.12, 0.56, 0, 16, "#ffad92", "#f27650");
  },
  table: (c, x, y, w, h) => {
    for (const [i, j] of [
      [0.2, h - 0.4],
      [w - 0.4, 0.2],
      [w - 0.4, h - 0.4],
    ])
      box(c, x + i, y + j, 0.2, 0.2, 0, 24, "#fff", "#fff", 2);
    box(c, x + 0.1, y + 0.1, w - 0.2, h - 0.2, 24, 6, "#ffe07a", "#ffcf33");
  },
  shelf: (c, x, y, w, h) => {
    box(c, x + 0.1, y + 0.06, 0.76, h - 0.12, 0, 54, "#fff", "#b4ecd6");
    for (const z of [18, 36]) poly(c, [P(x + 0.86, y + 0.06, z), P(x + 0.86, y + h - 0.06, z)], 0);
  },
  plant: (c, x, y) => {
    box(c, x + 0.3, y + 0.3, 0.4, 0.4, 0, 14, "#fff", "#ff8f6b");
    const [a, b] = P(x + 0.5, y + 0.5, 34);
    c.beginPath();
    for (const [i, j, r] of [
      [-9, 4, 11],
      [10, 3, 11],
      [0, -9, 13],
    ]) {
      c.moveTo(a + i + r, b + j);
      c.arc(a + i, b + j, r, 0, 7);
    }
    c.lineWidth = 5;
    c.strokeStyle = I;
    c.stroke();
    c.fillStyle = "#43c593";
    c.fill();
  },
};
function fruit(c: Ctx, k: Thing["kind"], a: number, b: number, r = 9) {
  c.lineWidth = 2.6;
  c.strokeStyle = I;
  c.fillStyle = k == "tomato" ? "#ff7a45" : "#ff5a4d";
  c.beginPath();
  c.ellipse(a, b, k == "tomato" ? r * 1.15 : r, r, 0, 0, 7);
  c.fill();
  c.stroke();
  c.lineWidth = 2.6;
  if (k == "ball") {
    c.strokeStyle = "#fff";
    c.beginPath();
    c.arc(a - r * 1.1, b, r, -0.8, 0.8);
    c.moveTo(a + r * 0.4, b - r * 0.7);
    c.arc(a + r * 1.1, b, r, Math.PI + 0.8, Math.PI - 0.8, true);
    c.stroke();
  } else {
    c.strokeStyle = "#2f9e72";
    c.beginPath();
    c.moveTo(a - (k == "tomato" ? 5 : 0), b - r - 1);
    c.lineTo(a + 6, b - r - 5);
    c.stroke();
  }
}
function mini(c: Ctx, s: Scene, now: number) {
  const [a, b] = P(s.x, s.y),
    dx = Math.cos(s.angle) - Math.sin(s.angle),
    dy = Math.cos(s.angle) + Math.sin(s.angle),
    bob = s.calm ? 0 : Math.sin(now / 160) * 1.2,
    R = (x: number, y: number, w: number, h: number, r: number, f: string) => {
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      c.fillStyle = f;
      c.fill();
      c.lineWidth = 2.8;
      c.strokeStyle = I;
      c.stroke();
    };
  c.fillStyle = "rgba(28,27,58,.16)";
  c.beginPath();
  c.ellipse(a, b + 2, 23, 9, 0, 0, 7);
  c.fill();
  R(a - 20, b - 14, 8, 14, 4, I);
  R(a + 12, b - 14, 8, 14, 4, I);
  R(a - 15, b - 22, 30, 18, 7, "#ffcf33");
  for (let i = 0; i < s.load; i++) fruit(c, "apple", a - 12 + i * 6, b - 23 - (i % 2) * 3, 5);
  const y = b - 52 + bob - (s.load ? 4 : 0);
  R(a - 20, y, 40, 28, 11, "#fff");
  if (dy > -0.35) {
    const f = Math.max(-5, Math.min(5, dx * 4));
    c.beginPath();
    c.roundRect(a - 14 + f, y + 6, 28, 16, 7);
    c.fillStyle = I;
    c.fill();
    c.fillStyle = "#ffcf33";
    for (const e of [-6, 6]) {
      c.fillRect(a + f + e + dx * 1.5 - 2.6, y + 11, 5.2, 6);
    }
  }
  if (s.brain == "raw") R(a - 15, y - 18, 30, 17, 4, I);
  else {
    c.beginPath();
    c.moveTo(a, y);
    c.lineTo(a, y - 8);
    c.stroke();
    c.beginPath();
    c.arc(a, y - 10, 3.6, 0, 7);
    c.fillStyle = "#ff8f6b";
    c.fill();
    c.stroke();
  }
}
const hue = (x: number, y: number) => ({ living: "#fff8e2", kitchen: "#eaf5ff", bedroom: "#8d84b8" })[roomAt(x, y)];
export function paint(c: Ctx, s: Scene, layout: Layout, now: number) {
  c.clearRect(0, 0, CW, CH);
  box(c, -0.2, -0.2, W + 0.4, H + 0.4, -16, 16, "#fff", "#b7a5f5", 3);
  for (const [x, y, w, h] of [
    [0, 0, 8.5, H],
    [8.5, 0, W - 8.5, 5.5],
    [8.5, 5.5, W - 8.5, H - 5.5],
  ])
    poly(c, [P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)], hue(Math.floor(x + 0.6), Math.floor(y + 0.6)), 0);
  const tile = (i: number, f: string) => {
    const x = i % W,
      y = Math.floor(i / W);
    poly(c, [P(x, y), P(x + 1, y), P(x + 1, y + 1), P(x, y + 1)], f, 0);
  };
  s.map?.forEach((i) => tile(i, "rgba(67,197,147,.26)"));
  s.view?.forEach((i) => tile(i, "rgba(255,207,51,.6)"));
  if (s.trail && s.trail.length > 1) {
    c.beginPath();
    s.trail.forEach(([x, y], i) => (i ? c.lineTo(...P(x + 0.5, y + 0.5)) : c.moveTo(...P(x + 0.5, y + 0.5))));
    c.setLineDash([1, 9]);
    c.lineCap = "round";
    c.lineWidth = 4;
    c.strokeStyle = "rgba(28,27,58,.35)";
    c.stroke();
    c.setLineDash([]);
  }
  if (s.sel)
    for (const f of ITEMS) {
      const p = layout[f.id],
        a = 0.12;
      poly(
        c,
        [P(p.x - a, p.y - a), P(p.x + f.w + a, p.y - a), P(p.x + f.w + a, p.y + f.h + a), P(p.x - a, p.y + f.h + a)],
        f.id == s.sel ? "#ffcf33" : "rgba(183,165,245,.55)",
        f.id == s.sel ? 3 : 0,
      );
    }
  // 뒤에 있는 것부터 그린다
  const o: Part[] = [
    ...FIXED.map((f) => ({ x: f.x, y: f.y, X: f.x + f.w, Y: f.y + f.h, d: () => LOOK[f.kind](c, f.x, f.y, f.w, f.h) })),
    ...ITEMS.map((f) => {
      const p = layout[f.id];
      return { x: p.x, y: p.y, X: p.x + f.w, Y: p.y + f.h, d: () => LOOK[f.id](c, p.x, p.y, f.w, f.h) };
    }),
    ...s.things.flatMap((t, i) =>
      s.taken.has(i)
        ? []
        : [
            {
              x: t.x + 0.3,
              y: t.y + 0.3,
              X: t.x + 0.7,
              Y: t.y + 0.7,
              d: () => {
                const [a, b] = P(t.x + 0.5, t.y + 0.5);
                c.fillStyle = "rgba(28,27,58,.16)";
                c.beginPath();
                c.ellipse(a, b + 3, 11, 5, 0, 0, 7);
                c.fill();
                fruit(c, t.kind, a, b - 5);
              },
            },
          ],
    ),
    { x: s.x - 0.25, y: s.y - 0.25, X: s.x + 0.25, Y: s.y + 0.25, d: () => mini(c, s, now) },
  ];
  const back = (a: Part, b: Part) => (a.X <= b.x + 0.01 || a.Y <= b.y + 0.01) && !(b.X <= a.x + 0.01 || b.Y <= a.y + 0.01),
    done = new Set<Part>();
  while (done.size < o.length) {
    const n = o.find((a) => !done.has(a) && !o.some((b) => b != a && !done.has(b) && back(b, a))) ?? o.find((a) => !done.has(a))!;
    done.add(n);
    n.d();
  }
}
