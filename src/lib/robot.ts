import { APPLES, BATTERY, DESIGN_STEPS, FIXED, H, ITEMS, KEEP_CLEAR, roomAt, SPOTS, W, type Design, type ItemId, type Kind, type Layout } from "@/data/robot";

export interface Thing { kind: "apple" | "ball" | "tomato"; x: number; y: number }
export interface House { cells: (Kind | null)[]; things: Thing[] }
export type EndReason = "win" | "battery" | "bump" | "spin" | "offline" | "basket" | "loop" | "missed";

/** 로봇이 한 번 움직일 때마다 한 장. turn은 90도씩 늘고 줄어서 화면에서 자연스럽게 이어진다. */
export interface Frame {
  x: number;
  y: number;
  turn: number;
  battery: number;
  /** 바구니에 담은 것들(things의 번호) */
  taken: number[];
  /** 카메라에 보이는 칸 */
  view: number[];
  say: string;
  bump?: boolean;
}
export interface Run { frames: Frame[]; end: EndReason; found: number }

const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const;
const RANGE = 3;
const LIMIT: Record<string, number> = { low: 0.3, mid: 0.6, high: 0.9 };
const COST: Record<string, number> = { optimized: 1, raw: 3, server: 1 };

const at = (x: number, y: number) => y * W + x;
const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H;
export const dirOf = (turn: number) => ((turn % 4) + 4) % 4;

function build(layout: Partial<Layout>) {
  const cells: House["cells"] = Array(W * H).fill(null);
  const put = (kind: Kind, x: number, y: number, w: number, h: number) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) cells[at(x + i, y + j)] = kind;
  };
  for (const f of FIXED) put(f.kind, f.x, f.y, f.w, f.h);
  for (const i of ITEMS) {
    const p = layout[i.id];
    if (p) put(i.id, p.x, p.y, i.w, i.h);
  }
  return cells;
}

/** 출발점에서 걸어서 닿는 칸들을 가까운 순서로 */
function reach(from: number, blocked: (i: number) => boolean) {
  const prev = new Map<number, number>([[from, from]]);
  for (const i of prev.keys()) {
    for (const [dx, dy] of DIRS) {
      const x = (i % W) + dx;
      const y = Math.floor(i / W) + dy;
      if (inside(x, y) && !prev.has(at(x, y)) && !blocked(at(x, y))) prev.set(at(x, y), i);
    }
  }
  return prev;
}

/** 가구를 놓을 수 있는 자리인지. 다른 가구나 문을 막거나 못 가는 곳이 생기면 안 된다. */
export function canPlace(layout: Layout, id: ItemId, x: number, y: number) {
  const item = ITEMS.find((i) => i.id === id)!;
  if (!inside(x, y) || !inside(x + item.w - 1, y + item.h - 1)) return false;
  const others = build({ ...layout, [id]: undefined });
  for (let j = 0; j < item.h; j++) for (let i = 0; i < item.w; i++) {
    if (others[at(x + i, y + j)] || KEEP_CLEAR.some(([cx, cy]) => cx === x + i && cy === y + j)) return false;
  }
  const cells = build({ ...layout, [id]: { x, y } });
  return reach(0, (i) => !!cells[i]).size === cells.filter((c) => !c).length;
}

export function makeHouse(layout: Layout): House {
  const cells = build(layout);
  const used = new Set<number>(KEEP_CLEAR.map(([x, y]) => at(x, y)));
  const things = SPOTS.map((s) => {
    const free = cells.flatMap((c, i) => (c || used.has(i) || roomAt(i % W, Math.floor(i / W)) !== roomAt(s.x, s.y) ? [] : [i]));
    const far = (i: number) => Math.hypot((i % W) - s.x, Math.floor(i / W) - s.y);
    const best = free.reduce((a, b) => (far(b) < far(a) ? b : a));
    used.add(best);
    return { kind: s.kind, x: best % W, y: Math.floor(best / W) };
  });
  return { cells, things };
}

/** 카메라 앞 부채꼴에서 가려지지 않은 칸 */
export function visible(cells: House["cells"], x: number, y: number, dir: number) {
  const [dx, dy] = DIRS[dir];
  const seen = [at(x, y)];
  for (let f = 1; f <= RANGE; f++) {
    for (let s = -f; s <= f; s++) {
      const tx = x + dx * f - dy * s;
      const ty = y + dy * f + dx * s;
      if (!inside(tx, ty) || Math.hypot(f, s) > RANGE + 0.3) continue;
      let clear = true;
      const steps = Math.max(f, Math.abs(s)) * 3;
      for (let k = 1; k < steps && clear; k++) {
        const c = at(Math.round(x + ((tx - x) * k) / steps), Math.round(y + ((ty - y) * k) / steps));
        clear = c === at(tx, ty) || !cells[c];
      }
      if (clear) seen.push(at(tx, ty));
    }
  }
  return seen;
}

/** 사과라고 확신하는 정도. 멀거나 어두우면 낮아진다. */
export function confidence(t: Thing, x: number, y: number) {
  const base = t.kind === "apple" ? 0.99 : t.kind === "ball" ? 0.52 : 0.56;
  const dark = roomAt(t.x, t.y) === "bedroom" ? 0.22 : 0;
  return Math.max(0.05, base - dark - Math.hypot(t.x - x, t.y - y) * 0.03);
}
export const isDetected = (design: Design, t: Thing, x: number, y: number) => confidence(t, x, y) >= LIMIT[design.detect];

/** 설계대로 로봇을 끝까지 움직여 본다. 같은 집과 설계는 언제나 같은 결과가 나온다. */
export function simulate(house: House, design: Design): Run {
  const { cells, things } = house;
  const cost = COST[design.brain];
  const canSeeWalls = design.data === "both";
  const seen = new Set<number>();
  const known = new Set<number>();
  const taken: number[] = [];
  const poses = new Map<string, number>();
  const frames: Frame[] = [];
  let x = 0, y = 0, turn = 0, battery = BATTERY, bumps = 0;
  let goal: number | null = null;
  /** 쫓아가는 중인 사과. 옆으로 도느라 안 보여도 담을 때까지 기억한다. */
  let chase: number | null = null;
  /** 지도에 적어 둔 사과 */
  const noted = new Set<number>();
  let say = "출발!";
  let hadWall = true;

  const look = () => {
    const view = visible(cells, x, y, dirOf(turn));
    for (const i of view) {
      seen.add(i);
      if (canSeeWalls && cells[i]) known.add(i);
    }
    return view;
  };
  const push = (bump?: boolean) => frames.push({ x, y, turn, battery, taken: [...taken], view: look(), say, bump });
  const found = () => taken.filter((i) => things[i].kind === "apple").length;
  const finish = (end: EndReason): Run => ({ frames, end, found: found() });
  const side = (rel: number) => {
    const [dx, dy] = DIRS[dirOf(turn + rel)];
    return inside(x + dx, y + dy) ? at(x + dx, y + dy) : -1;
  };
  const blocked = (i: number) => i < 0 || (canSeeWalls ? !!cells[i] : known.has(i));
  const forward = () => {
    const i = side(0);
    battery -= cost;
    if (i < 0 || cells[i]) {
      bumps++;
      if (i >= 0) known.add(i);
      say = "쿵! 가구에 부딪혔어요";
      push(true);
      return;
    }
    x = i % W;
    y = Math.floor(i / W);
    push();
  };
  const rotate = (by: number) => {
    turn += by;
    battery -= cost;
    push();
  };
  /** 목표 칸 쪽으로 한 번 돌거나 한 칸 간다 */
  const toward = (target: number) => {
    const prev = reach(at(x, y), (i) => known.has(i));
    if (!prev.has(target)) return false;
    let next = target;
    while (prev.get(next) !== at(x, y)) next = prev.get(next)!;
    const want = DIRS.findIndex(([dx, dy]) => at(x + dx, y + dy) === next && inside(x + dx, y + dy));
    const diff = dirOf(want - turn);
    if (diff === 0) forward();
    else rotate(diff === 3 ? -1 : 1);
    return true;
  };

  push();
  if (design.data === "blocked") {
    for (let i = 0; i < 10; i++) {
      say = "여기도 막혔어요… 저기도 막혔어요…";
      rotate(-1);
    }
    return finish("spin");
  }

  while (battery > 0) {
    if (bumps >= 3) return finish("bump");
    if (design.brain === "server" && roomAt(x, y) === "bedroom" && x > 8) {
      say = "인터넷이 끊겼어요… 서버의 답을 기다려요…";
      push();
      return finish("offline");
    }
    const here = things.findIndex((t, i) => !taken.includes(i) && at(t.x, t.y) === at(x, y) && isDetected(design, t, x, y));
    if (here >= 0) {
      taken.push(here);
      goal = null;
      chase = null;
      hadWall = false;
      poses.clear();
      say = `사과를 담았어요! (바구니 ${taken.length}칸)`;
      battery -= cost;
      push();
      if (found() === APPLES) return finish("win");
      if (taken.length >= APPLES) return finish("basket");
      continue;
    }
    {
      const view = new Set(frames.at(-1)!.view);
      const near = things
        .map((t, i) => ({ i, t, far: Math.hypot(t.x - x, t.y - y) }))
        .filter(({ i, t }) => !taken.includes(i) && (noted.has(i) || (view.has(at(t.x, t.y)) && isDetected(design, t, x, y))))
        .sort((p, q) => p.far - q.far);
      if (design.explore === "map") near.forEach(({ i }) => noted.add(i));
      if (near.length && chase === null) chase = near[0].i;
    }
    if (chase !== null) {
      say = "사과를 찾았어요! 다가가요";
      if (toward(at(things[chase].x, things[chase].y))) continue;
      chase = null;
    }

    if (design.explore === "map") {
      say = "지도에 없는 곳으로 가요";
      if (goal === null || seen.has(goal)) {
        goal = null;
        for (const i of reach(at(x, y), (c) => known.has(c)).keys()) if (!seen.has(i)) { goal = i; break; }
      }
      if (goal === null) {
        say = "지도를 다 그렸는데 사과가 모자라요";
        push();
        return finish("missed");
      }
      if (!toward(goal)) goal = null;
      continue;
    }

    const pose = `${x},${y},${dirOf(turn)}`;
    const times = (poses.get(pose) ?? 0) + 1;
    poses.set(pose, times);
    if (times > 2) {
      say = "어? 여기는 아까 왔던 곳인데…";
      push();
      return finish("loop");
    }
    if (design.explore === "wall") {
      say = "왼쪽 벽을 따라가요";
      const wall = blocked(side(-1));
      if (!wall && hadWall) {
        hadWall = false;
        rotate(-1);
        if (!blocked(side(0))) forward();
        hadWall = blocked(side(-1));
        continue;
      }
      if (wall) hadWall = true;
    } else say = "앞으로 가요";
    if (blocked(side(0))) {
      say = "앞이 막혀서 돌아요";
      rotate(design.explore === "wall" ? 1 : -1);
    } else forward();
  }
  say = "배터리가 다 됐어요…";
  battery = 0;
  push();
  return finish("battery");
}

/** 알맞지 않은 설계와 그 이유 */
export const flaws = (design: Design) =>
  DESIGN_STEPS.flatMap((s) => {
    const why = s.options.find((o) => o.value === design[s.id])?.why;
    return why ? [{ id: s.id, title: s.title, why }] : [];
  });

/** 이번 주행에서 실제로 문제가 된 설계만 고른다. 아직 겪지 않은 문제는 말하지 않는다. */
export function causes(run: Run, design: Design, things: Thing[]) {
  const all = flaws(design);
  const wrongPick = run.frames.at(-1)!.taken.some((i) => things[i].kind !== "apple");
  const happened: Record<string, boolean> = {
    data: run.end === "bump" || run.end === "spin",
    detect: wrongPick || run.end === "missed",
    brain: run.end === "offline" || (design.brain === "raw" && run.end === "battery"),
    explore: run.end === "loop" || run.end === "battery",
  };
  const mine = all.filter((f) => happened[f.id]);
  return mine.length ? mine : all;
}
