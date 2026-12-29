"use client";

/** 성적표 파일을 글로 바꾼다. 모든 일은 이 브라우저 안에서 끝나고 파일을 어디에도 보내지 않는다. */
export async function fileToText(file: File): Promise<string> {
  if (/\.pdf$/i.test(file.name) || file.type === "application/pdf") return pdfToText(await file.arrayBuffer());
  const bytes = new Uint8Array(await file.arrayBuffer());
  // xlsx(PK)와 옛 xls(D0 CF)는 글자로 읽을 수 없다
  if ((bytes[0] === 0x50 && bytes[1] === 0x4b) || (bytes[0] === 0xd0 && bytes[1] === 0xcf)) throw new Error("excel");
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    text = new TextDecoder("euc-kr").decode(bytes);
  }
  // 학교 시스템의 엑셀 내려받기는 실제로는 HTML 표인 경우가 있다
  if (!/<table/i.test(text)) return text;
  const rows = [...new DOMParser().parseFromString(text, "text/html").querySelectorAll("tr")];
  return rows.map((r) => [...r.children].map((c) => c.textContent?.trim().replace(/\s+/g, " ")).join("\t")).join("\n");
}

async function pdfToText(data: ArrayBuffer) {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
  const task = pdfjs.getDocument({ data, cMapUrl: "/pdf-cmaps/", cMapPacked: true });
  try {
    const pdf = await task.promise;
    const lines: string[] = [];
    for (let n = 1; n <= pdf.numPages; n++) {
      const { items } = await (await pdf.getPage(n)).getTextContent();
      const words = items.flatMap((i) => ("str" in i && i.str.trim() ? [{ text: i.str, x: i.transform[4] as number, y: i.transform[5] as number, w: i.width, h: i.height || 10 }] : []));
      words.sort((a, b) => b.y - a.y || a.x - b.x);
      // 높이가 비슷한 글자를 한 줄로 모으고, 사이가 넓으면 다른 칸으로 나눈다
      const rows: (typeof words)[] = [];
      for (const w of words) {
        const row = rows.at(-1);
        if (row && Math.abs(row[0].y - w.y) < w.h * 0.5) row.push(w);
        else rows.push([w]);
      }
      for (const row of rows) {
        row.sort((a, b) => a.x - b.x);
        lines.push(row.reduce((line, w, i) => {
          if (!i) return w.text;
          const gap = w.x - (row[i - 1].x + row[i - 1].w);
          return line + (gap > w.h * 0.7 ? "\t" : gap > w.h * 0.15 ? " " : "") + w.text;
        }, ""));
      }
    }
    return lines.join("\n");
  } catch (e) {
    throw new Error(e instanceof Error && e.name === "PasswordException" ? "locked" : "broken");
  } finally {
    void task.destroy();
  }
}
