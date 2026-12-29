/**
 * AWS 콘솔을 닮은 연습용 화면의 부품.
 * 색과 둥근 정도는 AWS가 공개한 디자인 시스템 Cloudscape(Apache 2.0)의 값을 썼다.
 * https://github.com/cloudscape-design/components/tree/main/style-dictionary/visual-refresh
 * AWS 로고와 공식 서비스 아이콘은 쓰지 않는다. 아이콘은 직접 그렸다.
 */
type IconId = "ec2" | "s3" | "rds" | "iam" | "sg" | "waf";

const ICONS: Record<IconId, [color: string, path: string]> = {
  ec2: ["#c2510a", "M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"],
  s3: ["#3f7d1c", "M4 6c0-3 16-3 16 0s-16 3-16 0l2.5 13c1 2.5 10 2.5 11 0L20 6"],
  rds: ["#8f2fc0", "M5 6c0-3 14-3 14 0s-14 3-14 0v12c0 3 14 3 14 0V6M5 12c0 3 14 3 14 0"],
  iam: ["#c4213c", "M8 12a4 4 0 1 1 0-.1M12 12h9v4M17 12v3"],
  sg: ["#c4213c", "M6 21V4h12v17M3 21h18M14.5 12v1.5"],
  waf: ["#c4213c", "M12 3l8 3v6c0 5-4 7.5-8 9-4-1.5-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5"],
};

export function ServiceIcon({ id, size = 32 }: { id: IconId; size?: number }) {
  const [color, path] = ICONS[id];
  return (
    <svg aria-hidden="true" viewBox="-4 -4 32 32" width={size} height={size} className="shrink-0" style={{ background: color }}>
      <path d={path} fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const PILL = "min-h-10 rounded-[20px] border-2 px-5 py-1.5 font-bold disabled:cursor-not-allowed disabled:border-[#c6c6cd] disabled:bg-[#ebebf0] disabled:text-[#656871]";
export const PRIMARY = `${PILL} border-[#ff9900] bg-[#ff9900] text-[#0f141a] hover:border-[#fa6f00] hover:bg-[#fa6f00]`;
export const NORMAL = `${PILL} border-[#006ce0] bg-white text-[#006ce0] hover:border-[#002b66] hover:bg-[#f0fbff] hover:text-[#002b66]`;

/** 위쪽 검은 줄과 경로가 있는 전체 틀 */
export function ConsoleFrame({ label, path, status, children }: { label: string; path: string[]; status?: string; children: React.ReactNode }) {
  return (
    <section aria-label={label} className="absolute inset-x-[3%] top-[7%] bottom-[3%] flex flex-col overflow-hidden rounded-lg border border-[#424650] bg-white text-[0.9375rem] text-[#0f141a] shadow-2xl max-md:inset-x-[1.5%] max-md:top-[6%] max-md:bottom-[1.5%]">
      <div className="flex shrink-0 items-center gap-4 bg-[#161d26] px-4 py-1.5 text-[#f9f9fa]">
        <strong className="whitespace-nowrap">AWS 연습 콘솔</strong>
        {/* 실제 화면의 분위기를 내는 장식이라 누를 수 없다 */}
        <span aria-hidden="true" className="flex flex-1 items-center gap-4 text-sm max-md:hidden">
          <svg viewBox="0 0 16 16" className="size-4" fill="currentColor">{[1, 6.5, 12].flatMap((y) => [1, 6.5, 12].map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="3" height="3" />))}</svg>
          <span className="flex w-80 items-center gap-2 rounded-lg border border-[#656871] bg-[#0f141a] px-3 py-1 text-[#a4a4ad]">
            <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="6.5" cy="6.5" r="4.5" /><path d="M10 10l5 5" /></svg>
            검색
          </span>
          <span className="ml-auto">서울 ▾</span>
          <span>산지니 사원 ▾</span>
        </span>
        {status && <span className="rounded bg-[#f9f9fa] px-2 text-sm font-bold text-[#0f141a] tabular-nums max-md:ml-auto">{status}</span>}
      </div>
      <p aria-label="현재 위치" className="shrink-0 border-b border-[#c6c6cd] px-4 py-1.5 text-sm max-md:hidden text-[#424650]">
        {path.map((p, i) => <span key={p}>{i > 0 && <span aria-hidden="true" className="mx-2">›</span>}<span className={i < path.length - 1 ? "" : "font-bold text-[#0f141a]"}>{p}</span></span>)}
      </p>
      {children}
    </section>
  );
}

const TONE = {
  error: { mark: "✕", look: "border-[#db0000] bg-[#fff5f5]", color: "text-[#db0000]" },
  success: { mark: "✓", look: "border-[#00802f] bg-[#effff1]", color: "text-[#00802f]" },
  info: { mark: "ⓘ", look: "border-[#006ce0] bg-[#f0fbff]", color: "text-[#006ce0]" },
  warning: { mark: "⚠", look: "border-[#855900] bg-[#fffef0]", color: "text-[#855900]" },
};

/** 알림 상자 */
export function Alert({ tone, children, action }: { tone: keyof typeof TONE; children: React.ReactNode; action?: React.ReactNode }) {
  const t = TONE[tone];
  return (
    <div className={`flex items-center gap-3 rounded-xl border-2 px-4 py-2 ${t.look}`}>
      <span aria-hidden="true" className={`text-lg font-extrabold ${t.color}`}>{t.mark}</span>
      <div className="flex-1">{children}</div>
      {action}
    </div>
  );
}

/** 제목 줄이 있는 흰 상자 */
export function Container({ title, description, children, className = "" }: { title: React.ReactNode; description?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-[#c6c6cd] bg-white ${className}`}>
      <div className="border-b border-[#ebebf0] px-4 py-2.5">
        <div className="text-lg font-extrabold">{title}</div>
        {description && <p className="text-sm text-[#424650]">{description}</p>}
      </div>
      <div className="px-4 py-3">{children}</div>
    </div>
  );
}

/** 고르면 파란 테두리가 생기는 칸 */
export const TILE = "flex cursor-pointer items-center gap-3 rounded-lg border border-[#8c8c94] bg-white px-3 py-2 has-checked:border-[#006ce0] has-checked:bg-[#f0fbff] has-checked:outline-1 has-checked:outline-[#006ce0] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#3454d1] has-disabled:cursor-not-allowed has-disabled:bg-[#ebebf0] has-disabled:text-[#656871]";
export const RADIO = "size-4 shrink-0 accent-[#006ce0] focus-visible:outline-none";
