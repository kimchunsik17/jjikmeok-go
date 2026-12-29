import { COURSE_ART } from "../site/art";
import { isCalm } from "../site/Reveal";
import type { PblId } from "@/lib/types";

/*
 * 첫 화면의 스크롤 장면. 한 번 굴릴 때마다 한 섹션씩 넘어간다.
 * 움직임을 줄이는 설정이거나 화면이 낮으면 보통 스크롤로 둔다.
 */
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => t * t * (3 - 2 * t);

/** 고른 답에서 과정 카드까지 선을 긋는다. strong은 아주 잘 맞는 과정이다. */
export function drawLines(root: HTMLElement, cur: number, strong: boolean[], animate: boolean) {
  const box = root.querySelector<HTMLElement>(".pick")!;
  const svg = box.querySelector<SVGSVGElement>(":scope > svg")!;
  const q = box.querySelector<HTMLElement>(".q")!;
  const cards = box.querySelector<HTMLElement>(".c")!;
  const R = box.getBoundingClientRect();
  const a = q.children[cur].getBoundingClientRect();
  const narrow = innerWidth <= 700;
  const calm = isCalm();
  let html = "";
  // 카드는 등장 중에 움직이므로 보이는 자리가 아니라 놓일 자리로 계산한다
  ([...cards.children] as HTMLElement[]).forEach((c, i) => {
    const top = c.offsetTop + (cards.offsetParent === c.offsetParent ? 0 : cards.offsetTop);
    let d: string;
    if (narrow) {
      if (i) return;
      const x = a.left + a.width / 2 - R.left, y = q.lastElementChild!.getBoundingClientRect().bottom - R.top + 6;
      const X = cards.offsetLeft + cards.offsetWidth / 2, Y = top - 6, k = (Y - y) * 0.55;
      d = `M${x} ${y}C${x} ${y + k} ${X} ${Y - k} ${X} ${Y}`;
    } else {
      const x = a.right - R.left + 8, y = a.top + a.height / 2 - R.top;
      const X = cards.offsetLeft - 8, Y = top + c.offsetHeight / 2, k = (X - x) * 0.5;
      d = `M${x} ${y}C${x + k} ${y} ${X - k} ${Y} ${X} ${Y}`;
    }
    html += `<path d="${d}" stroke-width="${strong[i] ? 4 : 2}" pathLength="1" ${animate ? 'stroke-dasharray="1" stroke-dashoffset="1"' : ""}/>`;
    if (!calm) for (let j = 0; j < 2; j++) {
      const begin = 0.5 + j * 0.95;
      html += `<circle r="7" fill="#ff8f6b" opacity="0"><animateMotion dur="1.9s" begin="${begin}s" repeatCount="indefinite" path="${d}"/><set attributeName="opacity" to="1" begin="${begin}s"/></circle>`;
    }
  });
  svg.innerHTML = html;
  svg.setCurrentTime(0);
  if (animate) svg.querySelectorAll("path").forEach((p) => p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 550, easing: "ease-out", fill: "forwards" }));
}

/** 옆에 있는 점: 이름과 멈추는 자리의 번호 */
export const DOTS = [["첫 화면", 0], ["추천", 1], ["게임", 2], ["PBL 과정", 3], ["수강생 작품", 8], ["마지막", 9]] as const;
const LAST = 10;

export function startStage(root: HTMLElement, courses: PblId[], on: { showPick: (visible: boolean) => void; redraw: () => void }) {
  const $ = <T extends HTMLElement = HTMLElement>(q: string) => root.querySelector<T>(q)!;
  const $$ = <T extends Element = HTMLElement>(q: string) => [...root.querySelectorAll<T>(q)];
  const calm = isCalm();
  const html = document.documentElement;
  const stopper = new AbortController();
  const opt = { signal: stopper.signal };
  const timers = new Set<number>();
  const later = (f: () => void, ms: number) => { const id = window.setTimeout(() => { timers.delete(id); f(); }, ms); timers.add(id); return id; };

  const pages = $$(".page"), intro = $(".intro"), tour = $(".tour"), pool = $(".pool"), hero = $(".hero"), footer = $("footer");
  const bar = $(".bar"), see = $(".see"), inner = pool.firstElementChild as HTMLElement;
  const steps = $$<HTMLAnchorElement>(".steps a"), arts = $$<SVGElement>(".see svg"), dots = $$<HTMLButtonElement>(".dots button");
  root.classList.add("js");

  const pin = () => $(".pin").offsetHeight;
  // 멈추는 자리: 첫 화면, 추천, 게임, 과정 5개, 작품, 마지막, 바닥
  const stops = () => [0, intro.offsetHeight - pin(), pages[0].offsetTop, ...courses.map((_, i) => tour.offsetTop + i * pin()), pages[1].offsetTop, pages[2].offsetTop, footer.offsetTop + footer.offsetHeight - pin()];
  let at = 0, moving = false, run = 0, shown = calm, step = -1;
  const near = () => stops().reduce((m, y, i, a) => (Math.abs(y - scrollY) < Math.abs(a[m] - scrollY) ? i : m), 0);

  function mark() {
    if (!moving) at = near();
    const n = moving ? at : near();
    let k = 0;
    DOTS.forEach((d, i) => { if (n >= d[1]) k = i; });
    dots.forEach((b, i) => (i === k ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
  }
  function setStep(i: number) {
    if (i === step) return;
    step = i;
    steps.forEach((a, j) => a.classList.toggle("on", i === j));
    arts.forEach((a, j) => a.classList.toggle("on", i === j));
    see.style.background = COURSE_ART[courses[i]].color;
  }
  function to(target: number, fast = false) {
    const i = clamp(target, 0, LAST), y = stops()[i], y0 = scrollY, id = ++run;
    at = i;
    const end = () => {
      if (id !== run) return;
      run++;
      scrollTo({ top: y, behavior: "instant" });
      moving = false;
      html.style.scrollSnapType = "";
      frame();
    };
    if (calm || fast || Math.abs(y - y0) < 2) { moving = false; return end(); }
    moving = true;
    html.style.scrollSnapType = "none";
    const ms = i === 1 || y0 < 5 ? 1150 : i > 3 && i < 8 ? 600 : 850, t0 = performance.now();
    const move = (t: number) => {
      if (id !== run) return;
      const p = clamp((t - t0) / ms);
      scrollTo({ top: y0 + (y - y0) * (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2), behavior: "instant" });
      if (p < 1) requestAnimationFrame(move); else end();
    };
    requestAnimationFrame(move);
    later(end, ms + 400);
  }
  const paged = () => !calm && innerHeight >= 560;

  let lastTime = 0, lastDelta = 0;
  addEventListener("wheel", (e) => {
    if (!paged() || e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    // 트랙패드의 관성은 값이 줄어들며 이어지므로 새 동작으로 세지 않는다
    const d = Math.abs(e.deltaY), n = performance.now();
    const fresh = n - lastTime > 140 || d > lastDelta * 1.4 + 4 || (d >= 90 && d === lastDelta);
    lastTime = n;
    lastDelta = d;
    if (!moving && fresh && d > 3) to(at + Math.sign(e.deltaY));
  }, { ...opt, passive: false });
  addEventListener("keydown", (e) => {
    if (!paged() || e.ctrlKey || e.altKey || e.metaKey) return;
    const button = (e.target as Element).closest?.("button");
    const d = ({ ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 } as Record<string, number>)[e.key] || (e.key === " " && !button ? (e.shiftKey ? -1 : 1) : 0);
    if (d) { e.preventDefault(); if (!moving) to(at + d); }
    else if (e.key === "Home" || e.key === "End") { e.preventDefault(); to(e.key === "Home" ? 0 : LAST); }
  }, opt);
  // 키보드로 옮겨 간 자리가 보이게 한다
  root.addEventListener("focusin", (e) => {
    const t = e.target as HTMLElement;
    if (!paged() || !t.matches(":focus-visible") || t.closest(".steps")) return;
    const p = t.closest<HTMLElement>(".page");
    const i = p ? [2, 8, 9][pages.indexOf(p)] : t.closest(".pool") ? 1 : t.closest(".hero") ? 0 : t.closest("footer") ? LAST : -1;
    if (i >= 0) to(i, true);
  }, opt);
  let resizing = 0;
  addEventListener("resize", () => {
    const i = at;
    on.redraw();
    clearTimeout(resizing);
    resizing = later(() => {
      if (paged() && !matchMedia("(pointer:coarse)").matches) to(i, true);
      frame();
      on.redraw();
    }, 120);
  }, opt);

  function frame() {
    // 다른 화면으로 넘어가는 중에는 높이가 0이다
    if (stopper.signal.aborted || !pin()) return;
    const vh = pin(), vw = innerWidth, p = scrollY / (intro.offsetHeight - vh);
    bar.classList.toggle("on", calm ? scrollY > 8 : p > 1.02);
    if (calm) { pages.forEach((x) => x.classList.add("in")); return; }
    const g = ease(clamp(p / 0.7)), far = Math.hypot(vw / 2, vh) * 1.04, r0 = vw * 0.9, cy = vh + (r0 - vh * 0.07) * (1 - g);
    pool.style.setProperty("--cy", `${cy}px`);
    pool.style.setProperty("--r", `${r0 + (far - r0) * g}px`);
    const h = clamp(p / 0.5);
    hero.style.transform = `translateY(${-h * vh * 0.16}px) scale(${1 - h * 0.14})`;
    hero.style.opacity = String(1 - h * 0.7);
    const k = ease(clamp((p - 0.27) / 0.36));
    inner.style.transform = `translateY(${(1 - k) * 110}px)`;
    inner.style.opacity = String(k);
    inner.style.visibility = k ? "" : "hidden";
    if (k > 0.9 !== shown) { shown = k > 0.9; on.showPick(shown); }
    setStep(Math.round(clamp((scrollY - tour.offsetTop) / (tour.offsetHeight - vh)) * (courses.length - 1)));
    // 섹션이 1px이라도 들어오면 나타나고 완전히 나가면 되돌린다. 들어온 쪽(위/아래)에서 밀려온다
    pages.forEach((x) => {
      const o = x.offsetTop - scrollY, v = Math.abs(o) < vh - 1;
      if (v === x.classList.contains("in")) return;
      if (v) { x.style.setProperty("--from", o < 0 ? "-1" : "1"); void x.offsetWidth; }
      x.classList.toggle("in", v);
    });
    // 마지막: 소스가 아래에서 다시 차오른다
    const z = clamp((scrollY - pages[2].offsetTop + vh) / vh);
    pages[2].style.setProperty("--rise", `${(1 - ease(clamp((z - 0.35) / 0.65))) * vh * 0.3}px`);
    mark();
  }
  let tick = 0;
  addEventListener("scroll", () => { tick ||= requestAnimationFrame(() => { tick = 0; frame(); }); }, { ...opt, passive: true });

  dots.forEach((b, i) => b.addEventListener("click", () => to(DOTS[i][1]), opt));
  const go = (i: number) => (calm ? setStep(i) : to(3 + i));
  steps.forEach((a, i) => {
    // 켜지지 않은 과정을 누르면 먼저 그 과정으로 옮겨 간다. Link보다 먼저 막아야 한다
    a.addEventListener("click", (e) => { if (!a.classList.contains("on")) { e.preventDefault(); e.stopPropagation(); go(i); } }, { ...opt, capture: true });
    a.addEventListener("focus", () => { if (a.matches(":focus-visible")) go(i); }, opt);
    if (calm) a.addEventListener("pointerenter", () => setStep(i), opt);
  });
  // 첫 화면의 마지막 버튼 다음에는 아직 숨어 있는 질문으로 간다
  $(".do .b:last-child").addEventListener("keydown", (e) => {
    if (calm || e.key !== "Tab" || e.shiftKey) return;
    e.preventDefault();
    scrollTo({ top: intro.offsetHeight - pin(), behavior: "instant" });
    frame();
    $(".q button").focus({ preventScroll: true });
  }, opt);

  if (shown) on.showPick(true);
  setStep(0);
  frame();
  void document.fonts.ready.then(() => { if (!stopper.signal.aborted) on.redraw(); });

  return () => {
    stopper.abort();
    run++;
    cancelAnimationFrame(tick);
    timers.forEach(clearTimeout);
    html.style.scrollSnapType = "";
  };
}
