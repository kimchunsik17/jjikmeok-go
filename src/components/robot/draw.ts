import { FIXED, H, ITEMS, roomAt, W, type ItemId, type Kind, type Layout } from "@/data/robot";
import type { Thing } from "@/lib/robot";

/** 위에서 비스듬히 내려다본 집. 칸 좌표를 화면 좌표로 바꿔 상자를 쌓아 그린다. */
export const VIEW_W = 960;
export const VIEW_H = 540;
const TW = 31;
const TH = 15.5;
const OX = VIEW_W / 2 - 62;
const OY = 94;

type Ctx = CanvasRenderingContext2D;
export const project = (x: number, y: number, z = 0): [number, number] => [OX + (x - y) * TW, OY + (x + y) * TH - z];
/** 화면에서 누른 곳의 바닥 칸 */
export const pick = (sx: number, sy: number): [number, number] => {
  const a = (sx - OX) / TW;
  const b = (sy - OY) / TH;
  return [Math.floor((a + b) / 2), Math.floor((b - a) / 2)];
};

export function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
function poly(c: Ctx, points: [number, number][], fill: string, stroke?: string) {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.stroke();
  }
}
/** 윗면, 왼쪽 면, 오른쪽 면이 보이는 상자 */
function box(c: Ctx, x: number, y: number, w: number, d: number, z: number, h: number, color: string) {
  const top = z + h;
  poly(c, [project(x, y + d, z), project(x + w, y + d, z), project(x + w, y + d, top), project(x, y + d, top)], shade(color, 0.78));
  poly(c, [project(x + w, y, z), project(x + w, y + d, z), project(x + w, y + d, top), project(x + w, y, top)], shade(color, 0.6));
  poly(c, [project(x, y, top), project(x + w, y, top), project(x + w, y + d, top), project(x, y + d, top)], color);
}

export const FLOOR = { living: ["#f0cf9f", "#e8c390"], kitchen: ["#e4edf2", "#cfdde6"], bedroom: ["#6f6a9c", "#655f92"] } as const;

function furniture(c: Ctx, kind: Kind, x: number, y: number, w: number, h: number) {
  switch (kind) {
    case "wall":
      return box(c, x, y, w, h, 0, 30, "#fff3dd");
    case "fridge":
      box(c, x + 0.08, y + 0.05, 0.84, 0.85, 0, 62, "#eaf1f7");
      box(c, x + 0.92, y + 0.65, 0.03, 0.08, 14, 34, "#7a879c");
      return;
    case "counter":
      box(c, x, y + 0.05, w, 0.8, 0, 26, "#c98a5a");
      box(c, x - 0.02, y + 0.03, w + 0.04, 0.86, 26, 4, "#fafafa");
      box(c, x + 0.3, y + 0.25, 0.8, 0.4, 30, 1, "#8fa3b5");
      box(c, x + 1.8, y + 0.2, 0.8, 0.5, 30, 2, "#3a3f55");
      return;
    case "bed":
      box(c, x + 0.05, y, 0.16, h, 0, 38, "#8a5a34");
      box(c, x + 0.1, y + 0.05, w - 0.15, h - 0.1, 4, 12, "#ffffff");
      box(c, x + 0.75, y + 0.03, w - 0.8, h - 0.06, 6, 13, "#7c9df0");
      box(c, x + 0.25, y + 0.2, 0.4, 0.65, 16, 5, "#fff6d8");
      box(c, x + 0.25, y + 1.1, 0.4, 0.65, 16, 5, "#fff6d8");
      return;
    case "sofa":
      box(c, x + 0.04, y + 0.04, w - 0.08, 0.26, 0, 34, "#e8745c");
      box(c, x + 0.04, y + 0.2, 0.2, 0.72, 0, 24, "#e8745c");
      box(c, x + 0.24, y + 0.3, w - 0.48, 0.62, 0, 15, "#ff927a");
      box(c, x + w - 0.24, y + 0.2, 0.2, 0.72, 0, 24, "#e8745c");
      return;
    case "table":
      for (const [i, j] of [[0.1, 0.1], [w - 0.25, 0.1], [0.1, h - 0.25], [w - 0.25, h - 0.25]]) box(c, x + i, y + j, 0.15, 0.15, 0, 24, "#8a5a34");
      box(c, x + 0.03, y + 0.03, w - 0.06, h - 0.06, 24, 4, "#c98a45");
      box(c, x + 0.75, y + 0.75, 0.5, 0.5, 28, 5, "#8fe0c0");
      return;
    case "shelf":
      box(c, x + 0.05, y + 0.04, 0.85, h - 0.08, 0, 60, "#a06a43");
      for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) {
        box(c, x + 0.9, y + 0.14 + i * 0.22, 0.02, 0.17, 5 + r * 19, 11 + ((i * 5 + r) % 4), ["#ffcf33", "#5a8de0", "#e8745c", "#5fc49a"][(i + r) % 4]);
      }
      return;
    case "plant": {
      box(c, x + 0.3, y + 0.3, 0.42, 0.42, 0, 16, "#dd7b54");
      const [sx, sy] = project(x + 0.5, y + 0.5, 16);
      for (const [dx, dy, r, col] of [[-10, -14, 11, "#2f9468"], [10, -16, 11, "#2f9468"], [0, -28, 13, "#46b985"], [-4, -12, 9, "#46b985"]] as const) {
        c.beginPath();
        c.arc(sx + dx, sy + dy, r, 0, 7);
        c.fillStyle = col;
        c.fill();
      }
    }
  }
}

export function thing(c: Ctx, kind: Thing["kind"], sx: number, sy: number, r: number) {
  c.beginPath();
  c.ellipse(sx, sy + r * 0.85, r, r * 0.4, 0, 0, 7);
  c.fillStyle = "rgba(28,27,58,.28)";
  c.fill();
  c.beginPath();
  c.arc(sx, sy, r, 0, 7);
  c.fillStyle = kind === "tomato" ? "#f0603a" : "#e0263f";
  c.fill();
  c.beginPath();
  c.arc(sx - r * 0.35, sy - r * 0.35, r * 0.25, 0, 7);
  c.fillStyle = "rgba(255,255,255,.85)";
  c.fill();
  c.lineWidth = Math.max(1, r * 0.2);
  if (kind === "ball") {
    c.strokeStyle = "#fff";
    c.beginPath();
    c.arc(sx - r * 0.9, sy, r * 0.95, -0.9, 0.9);
    c.moveTo(sx + r * 0.38, sy - r * 0.7);
    c.arc(sx + r * 0.95, sy, r * 0.9, Math.PI + 0.9, Math.PI - 0.9, true);
    c.stroke();
    return;
  }
  c.strokeStyle = "#5e3a24";
  c.beginPath();
  c.moveTo(sx, sy - r * 0.8);
  c.lineTo(sx + r * 0.15, sy - r * 1.4);
  c.stroke();
  c.fillStyle = "#3aa35c";
  for (const side of kind === "tomato" ? [-1, 1] : [1]) {
    c.beginPath();
    c.ellipse(sx + side * r * 0.5, sy - r * 1.05, r * 0.45, r * 0.22, side * -0.4, 0, 7);
    c.fill();
  }
}

/** 돌아가는 상자. 보이는 옆면만 그린다. */
function turned(c: Ctx, cx: number, cy: number, angle: number, ox: number, oy: number, len: number, wid: number, z: number, h: number, color: string) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const at = (a: number, b: number): [number, number] => [cx + (ox + a) * cos - (oy + b) * sin, cy + (ox + a) * sin + (oy + b) * cos];
  const corners = [at(-len / 2, -wid / 2), at(len / 2, -wid / 2), at(len / 2, wid / 2), at(-len / 2, wid / 2)];
  corners.forEach(([x1, y1], i) => {
    const [x2, y2] = corners[(i + 1) % 4];
    const nx = y2 - y1;
    const ny = x1 - x2;
    if (nx + ny <= 0.0001) return;
    const light = 0.6 + 0.2 * (ny / Math.hypot(nx, ny));
    poly(c, [project(x1, y1, z), project(x2, y2, z), project(x2, y2, z + h), project(x1, y1, z + h)], shade(color, light));
  });
  poly(c, corners.map(([x, y]) => project(x, y, z + h)), color);
}

export interface Look { design: Partial<Record<string, string>>; basket: number }
/** 바퀴 둘, 앞쪽 카메라, 등에 Jetson 보드를 얹은 로봇. 설계에 따라 부품이 달라진다. */
export function robot(c: Ctx, x: number, y: number, angle: number, look: Look) {
  const [sx, sy] = project(x, y);
  c.beginPath();
  c.ellipse(sx, sy + 2, 24, 12, 0, 0, 7);
  c.fillStyle = "rgba(28,27,58,.3)";
  c.fill();
  const part = (ox: number, oy: number, len: number, wid: number, z: number, h: number, color: string) => turned(c, x, y, angle, ox, oy, len, wid, z, h, color);
  // 뒤쪽 바퀴부터 앞쪽 바퀴 순서로 그린다
  const near = Math.cos(angle) - Math.sin(angle) > 0 ? 1 : -1;
  part(0, -near * 0.29, 0.3, 0.1, 0, 13, "#2a2950");
  part(0, 0, 0.62, 0.48, 5, 11, "#ffcf33");
  part(0, near * 0.29, 0.3, 0.1, 0, 13, "#2a2950");
  // 두뇌
  part(-0.08, 0, 0.32, 0.34, 16, 3, look.design.brain === "server" ? "#9aa4bb" : "#3fae6a");
  if (look.design.brain === "raw") part(-0.08, 0, 0.3, 0.3, 19, 16, "#4b5290");
  else if (look.design.brain === "server") part(-0.18, 0, 0.05, 0.05, 19, 24, "#e8745c");
  else part(-0.08, 0, 0.2, 0.2, 19, 6, "#2a2950");
  // 카메라
  part(0.24, 0, 0.1, 0.16, 16, 12, "#ffffff");
  part(0.24, 0, 0.12, 0.34, 26, 11, "#ffffff");
  part(0.305, -0.085, 0.02, 0.09, 29, 5, "#1c1b3a");
  part(0.305, 0.085, 0.02, 0.09, 29, 5, "#1c1b3a");
  // 담은 사과
  for (let i = 0; i < look.basket; i++) {
    const [ax, ay] = project(x, y, 44 + i * 9);
    thing(c, "apple", ax, ay, 5);
  }
}

export interface Scene {
  layout: Layout;
  things: Thing[];
  taken: ReadonlySet<number>;
  /** 로봇 위치(칸 가운데 기준)와 방향(라디안) */
  bot: { x: number; y: number; angle: number; look: Look };
  view?: ReadonlySet<number>;
  /** 지금까지 그린 지도 */
  map?: ReadonlySet<number>;
  trail?: [number, number][];
  /** 옮기는 중인 가구 */
  selected?: ItemId;
  hover?: { cells: [number, number][]; ok: boolean };
  time: number;
}

export function drawHouse(c: Ctx, s: Scene) {
  c.clearRect(0, 0, VIEW_W, VIEW_H);
  const sky = c.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, "#3a4180");
  sky.addColorStop(1, "#23264f");
  c.fillStyle = sky;
  c.fillRect(0, 0, VIEW_W, VIEW_H);
  // 집 받침과 바닥
  box(c, -0.25, -0.25, W + 0.5, H + 0.5, -14, 13, "#b98f5c");
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    const tile = [project(x, y), project(x + 1, y), project(x + 1, y + 1), project(x, y + 1)];
    poly(c, tile, FLOOR[roomAt(x, y)][(x + y) % 2]);
    if (s.map?.has(i)) poly(c, tile, "rgba(70,150,255,.26)", "rgba(40,110,220,.45)");
    if (s.view?.has(i)) poly(c, tile, "rgba(255,226,80,.5)");
  }
  // 러그와 충전기
  poly(c, [project(2, 4.2), project(6, 4.2), project(6, 5.8), project(2, 5.8)], "rgba(255,255,255,.4)");
  box(c, 0.1, 0.1, 0.8, 0.8, 0, 2, "#5fc49a");
  // 뒷벽과 창문
  c.lineWidth = 1;
  const wallL = "#ffe9c4";
  poly(c, [project(0, 0), project(W, 0), project(W, 0, 84), project(0, 0, 84)], shade(wallL, 0.95));
  poly(c, [project(0, 0), project(0, H), project(0, H, 84), project(0, 0, 84)], shade(wallL, 0.8));
  for (const [a, b] of [[2, 4.4], [10, 12.6]]) {
    poly(c, [project(a, 0, 34), project(b, 0, 34), project(b, 0, 70), project(a, 0, 70)], "#fff");
    poly(c, [project(a + 0.12, 0, 37), project(b - 0.12, 0, 37), project(b - 0.12, 0, 67), project(a + 0.12, 0, 67)], "#8fd0f5");
  }
  poly(c, [project(0, 3, 34), project(0, 6, 34), project(0, 6, 70), project(0, 3, 70)], "#fff");
  poly(c, [project(0, 3.12, 37), project(0, 5.88, 37), project(0, 5.88, 67), project(0, 3.12, 67)], "#7cbbe4");

  if (s.hover) for (const [x, y] of s.hover.cells) poly(c, [project(x, y), project(x + 1, y), project(x + 1, y + 1), project(x, y + 1)], s.hover.ok ? "rgba(60,190,120,.65)" : "rgba(220,50,70,.6)");
  if (s.trail && s.trail.length > 1) {
    c.beginPath();
    s.trail.forEach(([x, y], i) => {
      const [sx, sy] = project(x + 0.5, y + 0.5);
      if (i) c.lineTo(sx, sy);
      else c.moveTo(sx, sy);
    });
    c.setLineDash([3, 7]);
    c.lineWidth = 3;
    c.strokeStyle = "rgba(28,27,58,.55)";
    c.stroke();
    c.setLineDash([]);
    c.lineWidth = 1;
  }

  // 먼 것부터 가까운 것 순서로 그린다
  const parts: { depth: number; paint: () => void }[] = [];
  const add = (kind: Kind, x: number, y: number, w: number, h: number, id?: ItemId) => {
    // 긴 벽은 한 칸씩 나눠야 로봇과 앞뒤가 맞는다
    if (kind === "wall") {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) parts.push({ depth: x + i + y + j + 1, paint: () => furniture(c, "wall", x + i, y + j, 1, 1) });
      return;
    }
    parts.push({
      depth: x + y + (w + h) / 2,
      paint: () => {
        if (id && id === s.selected) {
          c.save();
          c.shadowColor = "#fff";
          c.shadowBlur = 18;
          furniture(c, kind, x, y, w, h);
          c.restore();
        }
        furniture(c, kind, x, y, w, h);
      },
    });
  };
  for (const f of FIXED) add(f.kind, f.x, f.y, f.w, f.h);
  for (const i of ITEMS) add(i.id, s.layout[i.id].x, s.layout[i.id].y, i.w, i.h, i.id);
  s.things.forEach((t, i) => {
    if (s.taken.has(i)) return;
    parts.push({
      depth: t.x + t.y + 1,
      paint: () => {
        const [sx, sy] = project(t.x + 0.5, t.y + 0.5, 8 + (t.kind === "apple" ? Math.abs(Math.sin(s.time / 400 + i)) * 4 : 0));
        thing(c, t.kind, sx, sy, 8);
      },
    });
  });
  parts.push({ depth: s.bot.x + s.bot.y + 0.02, paint: () => robot(c, s.bot.x, s.bot.y, s.bot.angle, s.bot.look) });
  parts.sort((a, b) => a.depth - b.depth).forEach((p) => p.paint());

  // 침실은 어둡다
  poly(c, [project(9, 6), project(W, 6), project(W, H), project(9, H)], "rgba(20,18,60,.3)");
}
