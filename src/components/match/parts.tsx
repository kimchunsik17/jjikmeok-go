"use client";

import { useLayoutEffect, useRef } from "react";
import { isCalm } from "../site/Reveal";

interface Option<T> { value: T; label: string; description?: string }

/** 여러 개 가운데 고르는 버튼 묶음. value가 배열이면 max개까지 여러 개를 고른다. */
export function Choices<T extends string | number>({ label, options, value, max = Infinity, look = "", onPick }: {
  label: string; options: readonly Option<T>[]; value: T | null | T[]; max?: number; look?: string; onPick: (v: T) => void;
}) {
  return (
    <div className={`op ${look}`} role="group" aria-label={label}>
      {options.map((o) => {
        const on = Array.isArray(value) ? value.includes(o.value) : value === o.value;
        return (
          <button key={o.value} type="button" className="pickable" aria-pressed={on} disabled={Array.isArray(value) && !on && value.length >= max} onClick={() => onPick(o.value)}>
            {o.label}{o.description && <small>{o.description}</small>}
          </button>
        );
      })}
    </div>
  );
}

/** 글자가 바뀌면 폭과 글자가 부드럽게 넘어가는 "다음" 버튼. 답을 고르기 전에는 숨긴다. */
export function NextButton({ label, ready = true, onClick }: { label: string; ready?: boolean; onClick: () => void }) {
  const button = useRef<HTMLButtonElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const before = useRef({ label, width: 0 });

  useLayoutEffect(() => {
    const b = button.current!, s = text.current!, old = before.current;
    b.getAnimations().forEach((a) => { if (a.id === "width") a.cancel(); });
    const width = b.offsetWidth;
    before.current = { label, width };
    if (old.label === label || isCalm()) return;
    b.querySelectorAll(".old").forEach((x) => x.remove());
    const ghost = document.createElement("span");
    ghost.className = "old";
    ghost.setAttribute("aria-hidden", "true");
    ghost.textContent = old.label;
    b.append(ghost);
    const how = { duration: 700, easing: "cubic-bezier(.3,0,.15,1)" };
    b.animate([{ width: `${old.width}px` }, { width: `${width}px` }], { ...how, id: "width" });
    ghost.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-22px)" }], { ...how, duration: 420, fill: "forwards" }).onfinish = () => ghost.remove();
    s.animate([{ opacity: 0, transform: "translateY(22px)" }, { opacity: 0, transform: "translateY(22px)", offset: 0.2 }, { opacity: 1, transform: "none" }], how);
  }, [label]);

  return (
    <div className="nx">
      <button ref={button} type="button" className={ready ? "b y go" : "b y go hid"} onClick={onClick}><span ref={text}>{label}</span></button>
    </div>
  );
}
