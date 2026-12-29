import type { JigsawPiece } from "@/data/puzzles";

const LEFT_PATH = "M12 2H166V34C166 22 190 22 190 45S166 68 166 56V88H12Q2 88 2 78V12Q2 2 12 2z";
const RIGHT_PATH = "M0 2H154Q164 2 164 12V78Q164 88 154 88H0V56C0 68 24 68 24 45S0 22 0 34z";

/** 왼쪽 조각은 튀어나온 홈, 오른쪽 조각은 들어간 홈이 있어 서로 맞물린다. */
export function PieceShape({
  side, piece, color,
}: { side: "left" | "right"; piece: JigsawPiece | null; color: string }) {
  return (
    <span className="relative block aspect-[166/90] w-full">
      <svg viewBox="0 0 166 90" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
        <path
          d={side === "left" ? LEFT_PATH : RIGHT_PATH}
          fill={piece ? color : "#e6e9f1"}
          stroke="#1c1b3a"
          strokeWidth="3.5"
          strokeLinejoin="round"
          strokeDasharray={piece ? undefined : "7 7"}
        />
      </svg>
      <span className={`absolute inset-0 flex flex-col items-center justify-center text-center leading-tight ${side === "right" ? "pl-7 pr-1" : "px-2"}`}>
        {piece ? (
          <>
            <span className="font-extrabold">{piece.text}</span>
            <span className="mt-0.5 text-xs">{piece.from}</span>
          </>
        ) : (
          <span aria-hidden="true" className="text-2xl font-extrabold text-soft">?</span>
        )}
      </span>
    </span>
  );
}
