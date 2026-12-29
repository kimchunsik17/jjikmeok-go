import { I } from "./art";
import { $ } from "./engine";

export interface Result {
  root: HTMLElement;
  game: string;
  title: string;
  tries: number;
  color: string;
  /** 560×400 자리에 그린 SVG 조각 */ art: string;
}

/* ---------- 결과 공유: 그림 한 장과 글을 만들어 기기의 공유 창으로 보낸다 ---------- */
export const TRIES = (n: number) => (n > 1 ? `${n}번 만에 해냈어요!` : "한 번에 해냈어요!");
const dataUrl = async (u: string) => {
  const b = await (await fetch(u)).blob();
  return new Promise<string>((r) => {
    const f = new FileReader();
    f.onload = () => r(String(f.result));
    f.readAsDataURL(b);
  });
};
/** 1080×1080 결과 그림. art는 560×400 자리에 그린 SVG 조각 */
async function resultCard({ root, game, title, tries, color, art }: Result) {
  const c = document.createElement("canvas"),
    x = c.getContext("2d")!,
    F = getComputedStyle(root).fontFamily;
  c.width = c.height = 1080;
  // 그림 파일은 SVG 안에 직접 넣어야 함께 그려진다
  for (const u of new Set([...art.matchAll(/href="([^"#]+)"/g)].map((m) => m[1])))
    art = art.replaceAll(`href="${u}"`, `href="${await dataUrl(u)}"`);
  await Promise.all([800, 700].map((w) => document.fonts.load(`${w} 60px ${F}`, `찍먹go ${game} ${title} ${TRIES(tries)}`)));
  const im = new Image();
  im.src =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="800" viewBox="0 0 560 400" fill="none">${art}</svg>`);
  await im.decode();
  x.fillStyle = color;
  x.fillRect(0, 0, 1080, 1080);
  x.textAlign = "center";
  x.fillStyle = I;
  const t = (s: string, y: number, z: number, w = 800) => {
    do x.font = `${w} ${z}px ${F}`;
    while (x.measureText(s).width > 940 && (z -= 2));
    x.fillText(s, 540, y);
  };
  t(game, 132, 46, 700);
  t(title, 246, 104);
  x.drawImage(im, 70, 222, 940, 671);
  x.beginPath();
  x.font = `700 44px ${F}`;
  const w = x.measureText(TRIES(tries)).width + 84;
  x.roundRect(540 - w / 2, 908, w, 86, 43);
  x.fill();
  x.fillStyle = "#fff";
  x.fillText(TRIES(tries), 540, 966);
  x.fillStyle = I;
  t("찍먹go", 1044, 34, 800);
  return new Promise<Blob | null>((r) => c.toBlob(r, "image/png"));
}
export async function share(o: Result) {
  const d = document.createElement("dialog"),
    text = `찍먹go ‘${o.game}’, ${TRIES(o.tries)}`,
    url = location.href.split("#")[0];
  d.className = "share";
  d.setAttribute("aria-label", "결과 공유하기");
  d.innerHTML = `<h2>결과를 자랑해 보세요</h2><img alt="${o.game} 결과: ${o.title} ${TRIES(o.tries)}" width="1080" height="1080"><div class="row"></div><p role="status"></p><button type="button" class="x">닫기</button>`;
  o.root.append(d);
  d.showModal();
  const img = $<HTMLImageElement>("img", d),
    row = $(".row", d),
    tell = (t: string) => {
      $("p", d).textContent = t;
    },
    add = (n: string, k: boolean, f: () => void) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "b" + (k ? " k" : "");
      b.textContent = n;
      b.onclick = f;
      row.append(b);
    };
  d.onclose = () => {
    URL.revokeObjectURL(img.src);
    d.remove();
  };
  $(".x", d).onclick = () => d.close();
  d.onclick = (e) => {
    if (e.target == d) d.close();
  };
  let blob: Blob | null = null;
  img.hidden = true;
  tell("그림을 만들고 있어요.");
  $(".x", d).focus();
  try {
    blob = await resultCard(o);
    if (!blob) throw new Error("그림 없음");
    img.src = URL.createObjectURL(blob);
    await img.decode();
    img.hidden = false;
    tell("");
  } catch {
    img.remove();
    tell("그림을 만들지 못했어요. 글은 공유할 수 있어요.");
  }
  const file = blob && new File([blob], "찍먹go-결과.png", { type: "image/png" }),
    withFile = file && "canShare" in navigator && navigator.canShare({ files: [file] });
  if ("share" in navigator)
    add("공유하기", true, () =>
      navigator.share({ title: "찍먹go", text, url, ...(withFile ? { files: [file] } : {}) }).then(
        () => tell("공유했어요!"),
        (e) => e.name != "AbortError" && tell("공유 창을 열지 못했어요. 아래 방법을 써 보세요."),
      ),
    );
  if (blob)
    add("그림 저장", !("share" in navigator), () => {
      const a = document.createElement("a");
      a.href = img.src;
      a.download = "찍먹go-결과.png";
      a.click();
      tell("그림을 저장했어요!");
    });
  add("링크 복사", false, async () => {
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      tell("복사했어요!");
    } catch {
      tell("복사하지 못했어요. 주소창의 주소를 복사해 주세요.");
    }
  });
  if (d.open) $("button", row).focus();
}
