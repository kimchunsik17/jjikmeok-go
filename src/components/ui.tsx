"use client";

export function Button({
  variant = "primary",
  ...props
}: { variant?: "primary" | "secondary" } & React.ComponentProps<"button">) {
  const look =
    variant === "primary"
      ? "bg-sun shadow-[0_4px_0_var(--color-sun-deep)] active:translate-y-1 active:shadow-none disabled:bg-line disabled:shadow-none disabled:translate-y-0"
      : "border-2 border-ink bg-white active:bg-line";
  return (
    <button
      type="button"
      {...props}
      className={`min-h-14 w-full rounded-2xl px-5 py-3 text-lg font-bold text-ink transition disabled:cursor-not-allowed disabled:text-soft ${look}`}
    />
  );
}

export function ExampleBadge() {
  return (
    <span className="inline-block rounded-md border border-current px-1.5 py-0.5 text-xs font-semibold">
      예시 점수
    </span>
  );
}

interface ChoiceGroupProps<T extends string | number> {
  name: string;
  legend: string;
  hint?: string;
  options: { value: T; label: string; description?: string; art?: React.ReactNode }[];
  value: T | null;
  onChange: (value: T) => void;
  /** 선택지를 한 줄에 나란히 놓는다 */
  inline?: boolean;
}

/** 기본 라디오 버튼을 써서 Tab과 방향키로 고를 수 있다. */
export function ChoiceGroup<T extends string | number>({
  name, legend, hint, options, value, onChange, inline,
}: ChoiceGroupProps<T>) {
  return (
    <fieldset>
      <legend className="text-lg font-bold">{legend}</legend>
      {hint && <p className="mt-0.5 text-[0.9375rem] text-soft">{hint}</p>}
      <div
        className={`mt-3 grid gap-2 ${inline ? "grid-flow-col auto-cols-fr" : ""}`}
      >
        {options.map((o) => (
          <label
            key={o.value}
            className={`relative flex min-h-14 cursor-pointer rounded-2xl border-2 border-line bg-white px-3 py-2.5 has-checked:border-ink has-checked:bg-[#fff4cc] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#3454d1] ${
              inline ? "flex-col items-center justify-center text-center" : "items-center gap-3"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className={`size-5 shrink-0 accent-ink focus-visible:outline-none ${o.art ? "absolute top-2 left-2" : ""}`}
            />
            {o.art && <span className="mt-4 mb-1 block">{o.art}</span>}
            <span>
              <span className="block leading-snug font-bold">{o.label}</span>
              {o.description && (
                <span className="block text-sm leading-snug text-soft">{o.description}</span>
              )}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
