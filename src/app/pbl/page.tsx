import type { Metadata } from "next";
import "@/styles/pbl.css";
import { CourseCards } from "@/components/pbl/CourseCards";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = { title: "찍먹go: PBL 알아보기" };

export default function Page() {
  return (
    <div className="site pbl">
      <SiteHeader current="pbl" />
      <main className="w"><CourseCards /></main>
      <SiteFooter>과정은 2026학년도 공고 기준이며 모집이 끝났어요.</SiteFooter>
    </div>
  );
}
