import { H, roomAt, W, type Design, type Kind } from "@/data/robot";
import { confidence, isDetected, type House } from "@/lib/robot";
import { FLOOR, shade, thing } from "./draw";

export const EYE_W = 320;
export const EYE_H = 180;
const FOV = 1.25;
const SCALE = EYE_W / 2 / Math.tan(FOV / 2);
const EYE = 0.34;
const HORIZON = EYE_H * 0.46;
const TALL: Record<Kind, [number, string]> = {
  wall: [1.2, "#ffe9c4"], fridge: [1.1, "#dfe8f0"], counter: [0.55, "#c98a5a"], bed: [0.4, "#7c9df0"],
  sofa: [0.5, "#f08068"], table: [0.5, "#c98a45"], shelf: [1.1, "#a06a43"], plant: [0.8, "#3aa35c"],
};

/** 로봇의 눈에 보이는 1인칭 화면. 칸을 따라 빛을 쏘아 벽과 가구의 높이를 구한다. */
export function drawEye(c: CanvasRenderingContext2D, house: House, design: Design, bot: { x: number; y: number; angle: number }, taken: ReadonlySet<number>) {
  const dark = roomAt(Math.floor(bot.x), Math.floor(bot.y)) === "bedroom";
  c.fillStyle = dark ? "#2b2a55" : "#fff8ea";
  c.fillRect(0, 0, EYE_W, HORIZON);
  const floor = c.createLinearGradient(0, HORIZON, 0, EYE_H);
  const base = FLOOR[roomAt(Math.floor(bot.x), Math.floor(bot.y))];
  floor.addColorStop(0, shade(base[1], 0.7));
  floor.addColorStop(1, base[0]);
  c.fillStyle = floor;
  c.fillRect(0, HORIZON, EYE_W, EYE_H - HORIZON);

  const nearest: number[] = [];
  for (let col = 0; col < EYE_W; col += 2) {
    const a = bot.angle + Math.atan((col - EYE_W / 2) / SCALE);
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    const flat = Math.cos(a - bot.angle);
    let [cx, cy] = [Math.floor(bot.x), Math.floor(bot.y)];
    let tx = ((dx > 0 ? cx + 1 : cx) - bot.x) / (dx || 1e-9);
    let ty = ((dy > 0 ? cy + 1 : cy) - bot.y) / (dy || 1e-9);
    const hits: { far: number; side: boolean; kind: Kind }[] = [];
    let last: Kind | null = null;
    for (let step = 0; step < 40; step++) {
      const side = tx < ty;
      const far = side ? tx : ty;
      if (side) { cx += Math.sign(dx); tx += Math.abs(1 / (dx || 1e-9)); } else { cy += Math.sign(dy); ty += Math.abs(1 / (dy || 1e-9)); }
      const out = cx < 0 || cy < 0 || cx >= W || cy >= H;
      const kind: Kind | null = out ? "wall" : house.cells[cy * W + cx];
      if (kind && kind !== last) hits.push({ far: far * flat, side, kind });
      last = kind;
      if (out || (kind && TALL[kind][0] > 1)) break;
    }
    nearest.push(hits[0]?.far ?? 99);
    for (const h of hits.reverse()) {
      const [tall, color] = TALL[h.kind];
      const d = Math.max(0.12, h.far);
      const top = HORIZON - ((tall - EYE) * SCALE) / d;
      const bottom = HORIZON + (EYE * SCALE) / d;
      c.fillStyle = shade(color, (h.side ? 0.92 : 0.76) * Math.max(0.35, 1 - d * 0.06) * (dark ? 0.6 : 1));
      c.fillRect(col, top, 2, bottom - top);
    }
  }

  const seen = house.things
    .map((t, i) => {
      const [dx, dy] = [t.x + 0.5 - bot.x, t.y + 0.5 - bot.y];
      return { t, i, depth: dx * Math.cos(bot.angle) + dy * Math.sin(bot.angle), across: -dx * Math.sin(bot.angle) + dy * Math.cos(bot.angle) };
    })
    .filter((s) => !taken.has(s.i) && s.depth > 0.25 && s.depth < 7)
    .sort((a, b) => b.depth - a.depth);
  for (const s of seen) {
    const sx = EYE_W / 2 + (s.across * SCALE) / s.depth;
    const r = (0.15 * SCALE) / s.depth;
    const col = Math.floor(sx / 2);
    if (sx < -r || sx > EYE_W + r || (nearest[Math.max(0, Math.min(nearest.length - 1, col))] ?? 0) < s.depth) continue;
    const sy = HORIZON + ((EYE - 0.15) * SCALE) / s.depth;
    thing(c, s.t.kind, sx, sy, r);
    if (s.depth > 3.6) continue;
    // 물체 인식 상자
    const sure = isDetected(design, s.t, bot.x - 0.5, bot.y - 0.5);
    const percent = Math.round(confidence(s.t, bot.x - 0.5, bot.y - 0.5) * 100);
    const color = sure ? "#2fd07f" : "#ffcf33";
    c.lineWidth = 3;
    c.strokeStyle = color;
    c.setLineDash(sure ? [] : [5, 4]);
    c.strokeRect(sx - r * 1.4, sy - r * 1.7, r * 2.8, r * 3);
    c.setLineDash([]);
    const label = `${sure ? "✓ 사과" : "? 글쎄"} ${percent}%`;
    c.font = "800 14px 'Wanted Sans Variable', sans-serif";
    const w = c.measureText(label).width + 10;
    const lx = Math.max(0, Math.min(EYE_W - w, sx - r * 1.4));
    const ly = Math.max(0, sy - r * 1.7 - 20);
    c.fillStyle = color;
    c.fillRect(lx, ly, w, 20);
    c.fillStyle = "#1c1b3a";
    c.fillText(label, lx + 5, ly + 15);
  }
}
