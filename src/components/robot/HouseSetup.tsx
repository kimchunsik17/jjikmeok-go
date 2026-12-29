"use client";

import { useState } from "react";
import { DEFAULT_LAYOUT, H, ITEMS, W, type ItemId, type Layout } from "@/data/robot";
import { canPlace, makeHouse } from "@/lib/robot";
import { BUTTON, Heading } from "../story/parts";
import { drawHouse, pick, VIEW_H, VIEW_W } from "./draw";
import { FULL, Stage } from "./Stage";

const MOVES = [["←", "왼쪽 위로", -1, 0], ["↑", "오른쪽 위로", 0, -1], ["↓", "왼쪽 아래로", 0, 1], ["→", "오른쪽 아래로", 1, 0]] as const;
const NOBODY: ReadonlySet<number> = new Set();

/** 가구를 옮겨 로봇이 달릴 집을 꾸민다 */
export function HouseSetup({ layout, onChange, onDone }: { layout: Layout; onChange: (l: Layout) => void; onDone: () => void }) {
  const [id, setId] = useState<ItemId>("sofa");
  const [hover, setHover] = useState<[number, number] | null>(null);
  const item = ITEMS.find((i) => i.id === id)!;
  const house = makeHouse(layout);

  /** 그 방향에서 놓을 수 있는 가장 가까운 자리로 옮긴다 */
  const move = (dx: number, dy: number) => {
    for (let n = 1; n < W; n++) {
      const [x, y] = [layout[id].x + dx * n, layout[id].y + dy * n];
      if (canPlace(layout, id, x, y)) return onChange({ ...layout, [id]: { x, y } });
    }
  };
  const cells: [number, number][] = [];
  if (hover) for (let j = 0; j < item.h; j++) for (let i = 0; i < item.w; i++) cells.push([hover[0] + i, hover[1] + j]);

  return (
    <section aria-label="집 꾸미기" className="absolute inset-0">
      <Stage
        width={VIEW_W}
        height={VIEW_H}
        className={`${FULL} cursor-pointer`}
        label="위에서 비스듬히 내려다본 집. 거실, 주방, 어두운 침실이 있고 바닥에 사과가 있어요."
        paint={(c, now) => drawHouse(c, {
          layout, things: house.things, taken: NOBODY, selected: id, time: now,
          bot: { x: 0.5, y: 0.5, angle: 0, look: { design: {}, basket: 0 } },
          hover: hover ? { cells, ok: canPlace(layout, id, ...hover) } : undefined,
        })}
        onLeave={() => setHover(null)}
        onPoint={(sx, sy, press) => {
          const [x, y] = pick(sx, sy);
          if (x < 0 || y < 0 || x >= W || y >= H) return setHover(null);
          setHover([x, y]);
          if (!press) return;
          // 다른 가구를 누르면 그 가구를 고른다
          const other = ITEMS.find((i) => i.id !== id && x >= layout[i.id].x && x < layout[i.id].x + i.w && y >= layout[i.id].y && y < layout[i.id].y + i.h);
          if (other) setId(other.id);
          else if (canPlace(layout, id, x, y)) onChange({ ...layout, [id]: { x, y } });
        }}
      />
      <div className="absolute top-3 left-3 max-w-[17rem] border-4 border-ink bg-white px-4 py-2 max-md:top-auto max-md:right-3 max-md:bottom-56 max-md:max-w-none">
        <Heading className="text-xl">로봇이 달릴 집이에요</Heading>
        <p>가구를 고르고 바닥을 누르면 옮겨져요.</p>
      </div>
      <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-center gap-2">
        {ITEMS.map((i) => (
          <button key={i.id} type="button" aria-pressed={i.id === id} onClick={() => setId(i.id)} className={`min-h-12 border-4 border-ink px-4 font-extrabold ${i.id === id ? "bg-sun" : "bg-white"}`}>
            {i.id === id && <span aria-hidden="true">● </span>}{i.name}
          </button>
        ))}
        <span className="mx-2 flex">
          {MOVES.map(([mark, name, dx, dy]) => (
            <button key={mark} type="button" aria-label={`${item.name} ${name} 옮기기`} onClick={() => move(dx, dy)} className="-ml-1 size-12 border-4 border-ink bg-white text-lg font-extrabold">{mark}</button>
          ))}
        </span>
        <button type="button" onClick={() => onChange(DEFAULT_LAYOUT)} className="min-h-12 px-2 font-bold text-white underline underline-offset-4">처음대로</button>
        <button type="button" onClick={onDone} className={`${BUTTON} bg-sun`}>로봇 설계하기</button>
      </div>
    </section>
  );
}
