import type { FoodDoc } from "@/data/puzzles";
import type { PblId } from "@/lib/types";

const INK = "#1c1b3a";
const line = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

type ArtProps = { className?: string };

export const COURSE_COLORS: Record<PblId, string> = {
  nvidia: "#8fe0c0",
  sprint: "#ff8f6b",
  cloud: "#9ccbff",
  genai: "#ffcf33",
  ondevice: "#cbbcf6",
};

function CourseShape({ id }: { id: PblId }) {
  if (id === "nvidia")
    return (
      <g {...line}>
        <path fill="none" d="M22 30l28-12M22 30l28 20M22 30l28 40M22 60L50 18M22 60l28-10M22 60l28 10M50 18l28 27M50 50l28-5M50 70l28-25" strokeWidth="3" />
        {[[22, 30], [22, 60], [50, 18], [50, 45], [50, 72]].map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r="8" fill="#fff" />
        ))}
        <circle cx="78" cy="45" r="11" fill="#ffcf33" />
      </g>
    );
  if (id === "sprint")
    return (
      <g {...line}>
        <path d="M42 10h16M50 10v10M74 22l6 6" fill="none" />
        <circle cx="50" cy="52" r="32" fill="#fff" />
        <path d="M50 52V20a32 32 0 0 1 30 21z" fill="#ffcf33" />
        <path d="M50 52l14-15" fill="none" />
        <path d="M4 42h10M2 54h10M6 66h10" fill="none" />
      </g>
    );
  if (id === "genai")
    return (
      <g {...line}>
        <path d="M10 14h66v46H42L26 76V60H10z" fill="#fff" />
        <path d="M43 22q3 13 16 15-13 3-16 15-3-12-16-15 13-2 16-15z" fill="#ff8f6b" />
        <path d="M84 58v18M75 67h18" fill="none" />
      </g>
    );
  if (id === "ondevice")
    return (
      <g {...line}>
        <path d="M34 10v10M50 10v10M66 10v10M34 70v10M50 70v10M66 70v10M15 30h10M15 45h10M15 60h10M75 30h10M75 45h10M75 60h10" fill="none" />
        <rect x="25" y="20" width="50" height="50" rx="8" fill="#fff" />
        <path d="M33 45q17-20 34 0-17 20-34 0z" fill="#8fe0c0" />
        <circle cx="50" cy="45" r="5" fill="#1c1b3a" />
      </g>
    );
  return (
    <g {...line}>
      <path d="M28 56a16 16 0 0 1 1-32 23 23 0 0 1 43 4 14 14 0 0 1 0 28z" fill="#fff" />
      <path d="M36 56v14M50 56v10M64 56v14" fill="none" />
      <circle cx="36" cy="76" r="6" fill="#ffcf33" />
      <circle cx="50" cy="73" r="6" fill="#ff8f6b" />
      <circle cx="64" cy="76" r="6" fill="#8fe0c0" />
    </g>
  );
}

export function CourseArt({ id, className }: { id: PblId } & ArtProps) {
  return (
    <svg viewBox="0 0 100 90" aria-hidden="true" className={className}>
      <CourseShape id={id} />
    </svg>
  );
}

/** 자료 한 장. 종류마다 색뿐 아니라 그림도 다르다. */
export function DocArt({ kind, course, className }: Pick<FoodDoc, "kind" | "course"> & ArtProps) {
  const old = kind === "old";
  return (
    <svg viewBox="0 0 100 116" aria-hidden="true" className={className}>
      <path {...line} d="M12 6h58l20 20v84H12z" fill={old ? "#e9dcc0" : "#fff"} strokeDasharray={old ? "9 7" : undefined} />
      <path {...line} d="M70 6v20h20" fill="none" />
      {course && (
        <g transform="translate(23 22) scale(.55)" opacity={old ? 0.5 : 1}>
          <CourseShape id={course} />
        </g>
      )}
      {kind === "club" && (
        <g {...line}>
          <path d="M26 58V32l34 8v-8M60 40v26" fill="none" />
          <circle cx="20" cy="60" r="7" fill="#ff8f6b" />
          <circle cx="54" cy="67" r="7" fill="#ffcf33" />
        </g>
      )}
      {kind === "menu" && (
        <g {...line}>
          <path d="M24 46h52q-3 24-26 24T24 46z" fill="#ff8f6b" />
          <path d="M38 36q-5-6 0-12M52 36q-5-6 0-12" fill="none" />
        </g>
      )}
      <path d="M26 84h48M26 96h32" stroke={INK} strokeWidth="5" strokeLinecap="round" opacity=".3" />
      {old && (
        <g transform="rotate(-14 60 80)">
          <rect x="26" y="66" width="62" height="28" rx="5" fill="#fff" stroke="#b3263f" strokeWidth="4" />
          <text x="57" y="87" fontSize="19" fontWeight="800" textAnchor="middle" fill="#b3263f">지난</text>
        </g>
      )}
    </svg>
  );
}

/** 자르는 크기: 같은 종이를 몇 조각으로 나누는지 보여준다. */
export function ChunkArt({ pieces, className }: { pieces: number } & ArtProps) {
  const gap = 5;
  const h = (84 - gap * (pieces - 1)) / pieces;
  return (
    <svg viewBox="0 0 80 92" aria-hidden="true" className={className}>
      {Array.from({ length: pieces }, (_, i) => (
        <rect key={i} x="10" y={4 + i * (h + gap)} width="60" height={h} rx="4" fill={["#8fe0c0", "#ff8f6b", "#9ccbff"][Math.floor((i * 3) / pieces)]} stroke={INK} strokeWidth="3.5" />
      ))}
    </svg>
  );
}
