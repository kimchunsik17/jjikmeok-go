import type { Metadata } from "next";
import Link from "next/link";
import "@/styles/play.css";
import { Reveal } from "@/components/site/Reveal";
import { CourseSvg } from "@/components/site/Svg";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { GAMES } from "@/data/extras";

export const metadata: Metadata = { title: "찍먹go: PBL 체험해보기" };

export default function Page() {
  return (
    <div className="site play">
      <SiteHeader current="play" />
      <main className="w">
        <h1>10분이면 충분해요</h1>
        <ul className="gs">
          {GAMES.map((g, i) => (
            <li key={g.href} className="rv" style={{ "--n": i % 2 } as React.CSSProperties}>
              <Link href={g.href} style={{ "--c": g.color } as React.CSSProperties}>
                <em>{g.course}</em>
                <b>{g.name}</b>
                <p>{g.text}</p>
                {g.image ? <img src={g.image} alt="" /> : <CourseSvg id={g.art} />}
                <span className="go" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter>게임의 답변과 점수는 예시예요. 이야기 속 회사와 가게는 가상이에요. 산지니는 부산대학교의 캐릭터이고, 게임 속 그림은 AI로 새로 그렸어요.</SiteFooter>
      <Reveal />
    </div>
  );
}
