/** 지난 회차에 들은 이유와 힌트 */
export function Help({ past, pastLabel = "지난번 부장님 말씀", hint }: { past?: string; pastLabel?: string; hint: string | null }) {
  return (
    <>
      {past && <p className="border-2 border-bad bg-[#fff0f1] px-4 py-2"><strong className="text-bad">{pastLabel}:</strong> {past}</p>}
      {hint && <p role="status" className="bg-[#e3f7ef] px-4 py-2"><strong className="text-good">힌트:</strong> {hint}</p>}
    </>
  );
}
export function HintButton({ open, onClick }: { open: boolean; onClick: () => void }) {
  return <button type="button" aria-expanded={open} onClick={onClick} className="min-h-11 shrink-0 border-2 border-ink bg-white px-4 font-bold">힌트 보기</button>;
}
/** 게임 화면 위에 뜨는 창 */
export const PANEL = "absolute inset-x-[5%] top-[9%] bottom-[4%] flex flex-col border-4 border-ink bg-white shadow-[0_0_0_4px_#fff] max-md:inset-x-[2%] max-md:top-[7%] max-md:bottom-[2%]";
