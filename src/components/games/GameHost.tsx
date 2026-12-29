"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import "@/styles/game.css";
import { start as cloud } from "./cloud";
import { start as repair } from "./repair";
import { start as robot } from "./robot";
import { start as sprint } from "./sprint";

const GAMES = { sprint, cloud, repair, robot };

/** 게임이 그려질 자리. 안쪽 화면은 게임 코드가 직접 그리고, 나갈 때 모두 치운다 */
export function GameHost({ id, color }: { id: keyof typeof GAMES; color: string }) {
  const host = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const root = host.current!;
    const off = new AbortController();
    GAMES[id](root, off.signal);
    return () => {
      off.abort();
      root.replaceChildren();
    };
  }, [id]);

  /** 게임 안의 링크도 새로고침 없이 넘어간다 */
  const go = (e: React.MouseEvent) => {
    const link = (e.target as Element).closest('a[href^="/"]');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    router.push(link.getAttribute("href")!);
  };

  return (
    <>
      <noscript>게임을 하려면 브라우저에서 자바스크립트를 켜 주세요.</noscript>
      <div ref={host} className={`site game ${id}`} style={{ background: color, minHeight: "100dvh" }} onClick={go} />
    </>
  );
}
