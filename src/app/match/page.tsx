import type { Metadata } from "next";
import { Match } from "@/components/match/Match";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = { title: "찍먹go: PBL 추천받기" };

export default function Page() {
  return (
    <div className="site match">
      <SiteHeader current="match" />
      <Match ai={!!process.env.GEMINI_API_KEY} />
      <SiteFooter>추천 기준은 찍먹go가 정한 예시예요. 과정은 2026학년도 공고 기준이며 모집이 끝났어요.</SiteFooter>
    </div>
  );
}
