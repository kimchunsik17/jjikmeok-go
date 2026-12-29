"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const MENU = [
  { href: "/match", label: "PBL 추천받기", id: "match" },
  { href: "/pbl", label: "PBL 알아보기", id: "pbl" },
  { href: "/play", label: "PBL 체험해보기", id: "play" },
] as const;

/** staged: 첫 화면처럼 배경을 켜는 때를 화면 쪽에서 정한다 */
export function SiteHeader({ current, staged }: { current?: "match" | "pbl" | "play"; staged?: boolean }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (staged) return;
    const check = () => setOn(window.scrollY > 8);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [staged]);

  return (
    <div className={on ? "bar on" : "bar"}>
      <header className="w">
        <Link className="logo" href="/">
          {/* 소스에 찍었다가 들어 올린 쿠키 */}
          <svg viewBox="-3 -7 38 38" aria-hidden="true">
            <g className="dip">
              <path d="M17-6A10 10 0 1 0 25.4 5.6 3.5 3.5 0 0 1 21.5 2 3.7 3.7 0 0 1 17.6-2 3.7 3.7 0 0 1 17-6z" fill="#ff8f6b" />
              <path d="M6 7.2q2.6 1.6 4.9 0t4.9.4 4.7-.4 4.7-.2A10 10 0 0 1 14.6 14q-.8.6-.8 2v3h-3.4v-4.2q0-1.2-.9-1.9A10 10 0 0 1 6 7.2z" fill="#ffcf33" />
              <path d="M11.4-.8h0M17.2 2.6h0M10.2 4.6h0" stroke="#1c1b3a" strokeWidth="2.6" strokeLinecap="round" />
            </g>
            <path d="M2 17h28v1a14 12 0 0 1-28 0z" fill="#ffcf33" />
            <path d="M2 20.5h28a14 10.5 0 0 1-28 0z" fill="#1c1b3a" />
          </svg>
          찍먹go
        </Link>
        <nav aria-label="주 메뉴">
          {MENU.map((m) => <Link key={m.id} href={m.href} aria-current={m.id === current ? "page" : undefined}>{m.label}</Link>)}
        </nav>
      </header>
    </div>
  );
}

export function SiteFooter({ children }: { children?: React.ReactNode }) {
  return (
    <footer>
      <div className="w">
        <div className="ft">
          <div>
            <Link className="logo" href="/">찍먹go</Link>
            <p className="no">부산대학교 공식 사이트가 아니라 테스트용 사이트입니다</p>
          </div>
          <div>
            <h3>바로가기</h3>
            <p className="ln">{MENU.map((m) => <Link key={m.id} href={m.href}>{m.label}</Link>)}</p>
          </div>
          <div>
            <h3>PBL 문의</h3>
            <p>부산대학교 AI융합교육원<br />TEL : 051-510-3737, 3738, 3624<br />(46241) 부산광역시 금정구 부산대학로 63번길 2</p>
          </div>
        </div>
        <p className="cp">{children}<br />© 2026 찍먹go</p>
      </div>
    </footer>
  );
}
