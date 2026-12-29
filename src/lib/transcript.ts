/**
 * 성적표 글에서 과목 이름만 꺼낸다. 이름, 학번, 성적은 결과에 담지 않는다.
 * 학교 성적표 양식이 바뀌어도 쓸 수 있도록 칸의 위치 대신 칸의 생김새로 구별한다.
 */
export interface Transcript {
  courses: string[];
  /** F나 U라서 뺀 과목 수 */
  failed: number;
  /** 성적표에 적힌 학과. 못 찾으면 없다. */
  major?: string;
  year?: number;
}

type Kind = "code" | "type" | "number" | "grade" | "word" | "skip";

const CODE = /^[A-Z]{2,4}\d{3,8}(-\d+)?$/;
const TYPE = /^(전공|전필|전선|전기|교양|교필|교선|일선|일반선택|효원|기초교양|심화전공|교직|자유선택|부전공|복수전공)(기초|필수|선택|핵심|균형|창의|교양|심화|과목|\s)*(영역)?$/;
const NUMBER = /^\d{1,4}(\.\d{1,2})?$/;
const GRADE = /^([ABCD][+0\-]?|F|S|U|P|NP)$/;
const FAILED = /^(F|U|NP)$/;
const SKIP = /^(\d{4}[-./]\d{1,2}([-./]\d{1,2})?|(\d{4}(학)?년도?)?\s*(제?\s*[12]\s*학기|(여름|겨울|하계|동계)(계절)?(학기|수업)?)|재수강|재이수|이수|-|\*+|[①-⑳])$/;
/** 과목이 아니라 사람이나 합계를 적은 줄 */
const PERSONAL = /(성\s*명|이\s*름|학\s*번|생년월일|주민|입학\s*(일|년)|졸업\s*(일|년|예정|학점)|발급|총장|평점|평균|합계|소계|총계|취득\s*학점|신청\s*학점|이수\s*학점|백분위|석차|소속|전화번호|주소\s)/;
const NAME_HEADER = /^(교과목\s*명|과목\s*명|교과목|과목|강의명|교과목명\(국문\))$/;
const GRADE_HEADER = /^(등급|성적|평가|학점등급)$/;

const kindOf = (cell: string): Kind =>
  CODE.test(cell) ? "code" : TYPE.test(cell) ? "type" : GRADE.test(cell) ? "grade" : NUMBER.test(cell) ? "number" : SKIP.test(cell) ? "skip" : "word";
const isName = (text: string) => /[가-힣]{2}|[A-Za-z]{3}/.test(text) && text.length <= 40;
const clean = (text: string) => text.replace(/^[*※·\s]+|[*\s]+$/g, "").replace(/\s+/g, " ");

export function readTranscript(raw: string): Transcript {
  const text = raw.normalize("NFKC");
  const courses = new Set<string>();
  let failed = 0;
  let nameAt = -1;
  let gradeAt = -1;
  const add = (name: string, grade?: string) => {
    if (grade && FAILED.test(grade)) failed++;
    else courses.add(clean(name));
  };

  for (const line of text.split(/\r?\n/)) {
    const cells = line.split(/\t|\s*\|\s*|,|\s{2,}/).map((c) => c.trim().replace(/^"|"$/g, ""));
    // 제목 줄이 있는 표는 과목 이름 칸을 그대로 읽는다
    const header = cells.findIndex((c) => NAME_HEADER.test(c));
    if (header >= 0 && cells.length > 2) {
      nameAt = cells.filter((c) => NAME_HEADER.test(c)).length === 1 && line.includes("\t") ? header : -1;
      gradeAt = cells.findIndex((c) => GRADE_HEADER.test(c));
      continue;
    }
    if (PERSONAL.test(line)) continue;
    if (nameAt >= 0 && line.includes("\t") && cells[nameAt] && kindOf(cells[nameAt]) === "word" && isName(cells[nameAt]) && cells.some((c) => ["code", "type", "number", "grade"].includes(kindOf(c)))) {
      add(cells[nameAt], cells[gradeAt]);
      continue;
    }
    readLine(cells).forEach((c) => add(c.name, c.grade));
  }

  const major = /([가-힣·]{2,14}(?:학과|학부|전공))(?![가-힣])/.exec(text.split(/\r?\n/).find((l) => /(소속|학과|학부)\s*[:\t ]/.test(l)) ?? "")?.[1];
  const year = /(?:학\s*년\s*[:\t ]\s*([1-4])|(?:^|[^\d년])([1-4])\s*학년(?!도))/m.exec(text);
  return { courses: [...courses], failed, major, year: year ? Number(year[1] ?? year[2]) : undefined };
}

/** 한 줄에 과목이 둘 이상 있을 수도 있다. 이름 뒤에 학점이나 등급이 나와야 과목으로 본다. */
function readLine(cells: string[]) {
  const parts: { kind: Kind; text: string }[] = [];
  for (const cell of cells) {
    if (!cell) continue;
    if (kindOf(cell) !== "word") {
      parts.push({ kind: kindOf(cell), text: cell });
      continue;
    }
    // 한 칸에 여러 정보가 붙어 있으면 낱말로 나눈다
    let name = "";
    const flush = () => { if (name) parts.push({ kind: "word", text: name }); name = ""; };
    for (const word of cell.split(" ")) {
      const kind = kindOf(word);
      if (kind === "word") name += (name && " ") + word;
      else { flush(); parts.push({ kind, text: word }); }
    }
    flush();
  }
  const found: { name: string; grade?: string }[] = [];
  let open: { name: string; marks: number; grade?: string } | null = null;
  let before = 0;
  const close = () => { if (open && open.marks >= 2) found.push(open); open = null; };
  for (const { kind, text } of parts) {
    if (kind === "word") {
      // 이름 뒤에 바로 이어지는 낱말은 교수 이름이나 비고다
      if (open && open.marks <= before) continue;
      if (!isName(text)) continue;
      if (open && !open.grade) continue;
      close();
      open = { name: text, marks: before, grade: undefined };
    } else if (kind === "code" || kind === "type") {
      if (open?.grade) { close(); before = 0; }
      if (open) open.marks++;
      else before++;
    } else if (open && (kind === "grade" || kind === "number")) {
      open.marks++;
      if (kind === "grade") { open.grade = text; before = 0; }
    }
  }
  close();
  return found;
}
