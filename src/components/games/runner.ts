import { I } from "./art";

/** 고른 대로 만들어진 점프 게임. bug는 잘못 고른 카드, play는 직접 해 보기 */
const GY = 286,
  HX = 150;
export function runner(cv: HTMLCanvasElement, { bug, play, over }: { bug?: string; play?: boolean; over: (score: number) => void }) {
  const x = cv.getContext("2d")!,
    FONT = getComputedStyle(cv).fontFamily;
  cv.width = 1280;
  cv.height = 720;
  let t = 0,
    cam = 0,
    y = 0,
    v = 0,
    n = 0,
    dead = 0,
    last = 0,
    sum = 0,
    done = false,
    score = 0;
  const rr = (a: number, b: number, w: number, h: number, r: number, f: string | null, s = 5) => {
    x.beginPath();
    x.roundRect(a, b, w, h, r);
    if (f) {
      x.fillStyle = f;
      x.fill();
    }
    if (s) {
      x.lineWidth = s;
      x.strokeStyle = I;
      x.stroke();
    }
  };
  const txt = (s: string, a: number, b: number, z: number, f = I) => {
    x.font = `750 ${z}px ${FONT}`;
    x.textAlign = "center";
    x.fillStyle = f;
    x.fillText(s, a, b);
  };
  let on = !play;
  const box = (i: number) => (play ? 560 + i * 500 + ((i * 137) % 5) * 26 : !bug && i > 3 ? 1e6 : 560 + i * 330),
    gap = 700,
    has = !["deco", "ai"].includes(bug!);
  const finish = () => {
    if (!done) {
      done = true;
      setTimeout(() => cv.isConnected && over(score), play ? 500 : 1500);
    }
  };
  const jump = () => {
    if (play && dead) return;
    on = true;
    if (n < 1) {
      v = 620;
      n = 1;
    }
  };
  function tick(d: number) {
    t += d;
    if (!on) return;
    if (dead) {
      dead += d;
      return;
    }
    const sp = play ? Math.min(360, 270 + score * 6) : 260;
    cam += sp * d;
    v -= 1700 * d;
    y += v * d;
    if (y <= 0 && !(["fast", "later"].includes(bug!) && cam + HX > gap)) {
      y = 0;
      v = 0;
      n = 0;
    }
    for (let i = 0; has; i++) {
      const b = box(i) - cam;
      if (b > 700) break;
      if (b < -60) continue;
      if (!play && !["easy", "copy", "redo"].includes(bug!) && b - HX < 104 && b - HX > 60 && y == 0) {
        jump();
        if (bug == "vague" && i == 1) {
          v = 760;
          n = 9;
        }
      }
      if (b < HX + 42 && b + 44 > HX + 6 && y < 40) {
        dead = 0.01;
        finish();
      }
      if (b + 44 < HX && i >= score) {
        score = i + 1;
      }
    }
    if (bug == "vague" && n == 9) {
      v = Math.max(v, 420);
      if (y > 420) {
        dead = 0.01;
        finish();
      }
    }
    if (["fast", "later"].includes(bug!) && y < -200) {
      dead = 0.01;
      finish();
    }
    if (!play && t > (bug ? 5 : 7.4)) finish();
  }
  function draw() {
    x.setTransform(2, 0, 0, 2, 0, 0);
    x.clearRect(0, 0, 640, 360);
    x.save();
    x.beginPath();
    x.roundRect(4, 4, 632, 352, 26);
    x.clip();
    const fish = bug == "ai";
    x.fillStyle = fish ? "#8fd0ee" : "#cfe8ff";
    x.fillRect(0, 0, 640, 360);
    if (!fish)
      for (const [a, b, k] of [
        [80, 70, 1],
        [330, 46, 0.8],
        [560, 92, 1.1],
      ]) {
        const q = ((((a - cam * 0.12) % 760) + 760) % 760) - 60;
        x.fillStyle = "#fff";
        x.beginPath();
        x.arc(q, b, 18 * k, 0, 7);
        x.arc(q + 24 * k, b - 9 * k, 23 * k, 0, 7);
        x.arc(q + 50 * k, b, 17 * k, 0, 7);
        x.fill();
      }
    for (let i = 0; i < 5; i++) {
      const q = ((((i * 210 - cam * 0.35) % 1050) + 1050) % 1050) - 200;
      x.fillStyle = fish ? "#74bde0" : "#b4ecd6";
      x.beginPath();
      x.ellipse(q + 90, GY, 120, 78, 0, Math.PI, 0);
      x.fill();
    }
    const cut = ["fast", "later"].includes(bug!) ? gap - cam : 640;
    x.fillStyle = fish ? "#f3dfb8" : "#43c593";
    x.fillRect(-10, GY, cut + 10, 90);
    x.lineWidth = 5;
    x.strokeStyle = I;
    x.beginPath();
    x.moveTo(-10, GY);
    x.lineTo(cut, GY);
    if (cut < 640) x.lineTo(cut, 380);
    x.stroke();
    if (cut < 640) {
      x.setLineDash([12, 12]);
      rr(cut + 40, 96, 240, 130, 18, "#fff");
      x.setLineDash([]);
      txt("여기는 아직", cut + 160, 154, 22);
      txt("못 만들었어요", cut + 160, 186, 22);
    }
    if (bug == "deco")
      for (let i = 0; i < 9; i++) {
        const q = ((((i * 92 - cam) % 828) + 828) % 828) - 70,
          h = [60, 88, 72][i % 3];
        x.lineWidth = 5;
        x.beginPath();
        x.moveTo(q, GY);
        x.lineTo(q, GY - h);
        x.stroke();
        for (let k = 0; k < 5; k++) {
          x.beginPath();
          x.arc(q + Math.cos(k * 1.257) * 13, GY - h + Math.sin(k * 1.257) * 13, 10, 0, 7);
          x.fillStyle = ["#ff9fb2", "#d9cffa", "#fff"][i % 3];
          x.fill();
          x.lineWidth = 3.5;
          x.stroke();
        }
        x.beginPath();
        x.arc(q, GY - h, 8, 0, 7);
        x.fillStyle = "#ffcf33";
        x.fill();
      }
    if (has)
      for (let i = 0; ; i++) {
        const b = box(i) - cam;
        if (b > 700 || b > cut - 40) break;
        if (b < -60) continue;
        rr(b, GY - 46, 44, 46, 8, "#ff8f6b");
        x.beginPath();
        x.moveTo(b, GY - 24);
        x.lineTo(b + 44, GY - 24);
        x.stroke();
      }
    if (!bug && !play) {
      const f = box(4) - cam + 20;
      x.lineWidth = 6;
      x.beginPath();
      x.moveTo(f, GY);
      x.lineTo(f, GY - 120);
      x.stroke();
      x.fillStyle = "#ff5a4d";
      x.beginPath();
      x.moveTo(f, GY - 120);
      x.lineTo(f + 56, GY - 100);
      x.lineTo(f, GY - 78);
      x.closePath();
      x.fill();
      x.lineWidth = 5;
      x.stroke();
    }
    x.save();
    x.translate(HX + 24, GY - y - 30 + (fish ? -70 + Math.sin(t * 4) * 22 : 0));
    if (dead && bug != "vague") x.rotate(-Math.min(dead * 4, 0.5));
    if (bug == "redo") {
      x.scale(-1, -1);
      x.translate(0, 8);
    }
    if (fish) {
      x.lineWidth = 5;
      x.fillStyle = "#ff8f6b";
      x.beginPath();
      x.moveTo(-26, 0);
      x.lineTo(-52, -20);
      x.lineTo(-52, 20);
      x.closePath();
      x.fill();
      x.stroke();
      x.beginPath();
      x.ellipse(0, 0, 34, 24, 0, 0, 7);
      x.fill();
      x.stroke();
      x.fillStyle = I;
      x.beginPath();
      x.arc(14, -5, 4.5, 0, 7);
      x.fill();
    } else {
      const s = y > 0 || dead ? 0 : Math.sin(t * 22) * 5;
      x.lineWidth = 6;
      x.lineCap = "round";
      x.beginPath();
      x.moveTo(-9, 20);
      x.lineTo(-9 + s, 28);
      x.moveTo(9, 20);
      x.lineTo(9 - s, 28);
      x.stroke();
      rr(-24, -24, 48, 44, 14, dead ? "#ffb199" : "#ffcf33");
      x.lineWidth = 5.5;
      x.beginPath();
      if (dead) {
        for (const q of [-9, 8]) {
          x.moveTo(q, -11);
          x.lineTo(q + 8, -3);
          x.moveTo(q + 8, -11);
          x.lineTo(q, -3);
        }
        x.lineWidth = 4;
      } else {
        x.moveTo(3, -9);
        x.lineTo(3, -1);
        x.moveTo(14, -9);
        x.lineTo(14, -1);
      }
      x.stroke();
    }
    x.restore();
    if (fish)
      for (let i = 0; i < 7; i++) {
        const q = (i * 97 + 30) % 620,
          b = 330 - ((t * 60 + i * 70) % 340);
        x.beginPath();
        x.arc(q, b, 6 + (i % 3) * 3, 0, 7);
        x.lineWidth = 3;
        x.strokeStyle = "#fff";
        x.stroke();
      }
    if (bug == "all")
      ["점수", "친구", "상점", "지도", "가방", "설정", "편지", "선물", "출석", "도움말", "순위", "채팅", "음악", "날씨", "운세"]
        .slice(0, Math.floor(t * 5))
        .forEach((s, i) => {
          const a = 20 + (i % 5) * 122,
            b = 22 + Math.floor(i / 5) * 84 + (i % 2) * 10;
          rr(a, b, 110, 62, 14, ["#ffcf33", "#fff", "#d9cffa", "#ffb199"][i % 4]);
          txt(s, a + 55, b + 39, 22);
        });
    if (bug == "once")
      for (let i = 0; i < Math.min(9, Math.floor((t - 0.8) * 3.2)); i++) {
        const a = 30 + ((i * 151) % 400),
          b = 24 + ((i * 83) % 210);
        rr(a, b, 190, 92, 14, "#fff");
        x.save();
        x.beginPath();
        x.roundRect(a, b, 190, 26, [14, 14, 0, 0]);
        x.fillStyle = "#ff5a4d";
        x.fill();
        x.restore();
        rr(a, b, 190, 92, 14, null);
        txt("오류 " + (i * 37 + 12), a + 95, b + 67, 24);
      }
    if (play) txt(on ? score + "개 넘음" : "누르면 출발!", on ? 560 : 320, on ? 46 : 150, on ? 24 : 34);
    x.restore();
    x.beginPath();
    x.roundRect(4, 4, 632, 352, 26);
    x.lineWidth = 8;
    x.strokeStyle = I;
    x.stroke();
  }
  const loop = (now: number) => {
    if (!cv.isConnected) return;
    sum += Math.min(60, now - (last || now));
    last = now;
    while (sum >= 1000 / 120) {
      tick(1 / 120);
      sum -= 1000 / 120;
    }
    draw();
    if (!(play && done && dead > 0.6)) requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  return { jump };
}
