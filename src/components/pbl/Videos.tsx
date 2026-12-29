"use client";

import { useState } from "react";
import type { Video } from "@/data/extras";

/** 누르기 전에는 미리보기 그림만 불러오고, 누르면 그 자리에서 재생한다 */
export function Videos({ list }: { list: Video[] }) {
  const [playing, setPlaying] = useState<string[]>([]);
  return (
    <ul className="vds">
      {list.map((v, i) => (
        <li key={v.id} className="rv" style={{ "--n": i } as React.CSSProperties}>
          <div className="vd">
            {playing.includes(v.id) ? (
              <iframe
                ref={(f) => f?.focus()} title={v.title} src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : (
              <button type="button" aria-label={`${v.title} 재생`} onClick={() => setPlaying([...playing, v.id])}>
                <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" loading="lazy" />
                <i aria-hidden="true" /><small>{v.length}</small>
              </button>
            )}
          </div>
          <b>{v.title}</b>
          <span>{v.channel} · <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener">유튜브에서 보기<em className="sr"> 새 창</em></a></span>
        </li>
      ))}
    </ul>
  );
}
