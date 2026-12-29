import type { PblId } from "@/lib/types";
import { COURSE_ART, WORK_ART, type WorkArtId } from "./art";

export function CourseSvg({ id, className }: { id: PblId; className?: string }) {
  return <svg viewBox="0 0 400 400" fill="none" aria-hidden="true" className={className} dangerouslySetInnerHTML={{ __html: COURSE_ART[id].svg }} />;
}
export function WorkSvg({ id }: { id: WorkArtId }) {
  return <svg viewBox="0 0 400 300" fill="none" aria-hidden="true" dangerouslySetInnerHTML={{ __html: WORK_ART[id] }} />;
}
/** 지어낸 작품 한 장. 늘 "예시" 표시를 단다. */
export function WorkArt({ id }: { id: WorkArtId }) {
  return <div className="th"><WorkSvg id={id} /><em>예시</em></div>;
}
