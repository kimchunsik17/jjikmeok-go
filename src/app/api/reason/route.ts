import { GoogleGenAI } from "@google/genai";
import { match } from "@/lib/match";
import { checkReasons, promptOf, readProfile, schemaOf, SYSTEM } from "@/lib/reason";

export const maxDuration = 30;

/** 무료로 쓸 수 있는 모델(2026-12-30 확인). 가볍고 빠른 것을 먼저 쓰고, 바쁘거나 한도가 차면 다음 것을 쓴다. */
const MODELS = ["gemini-3.5-flash-lite", "gemini-3.8-flash"];
const TIMEOUT = 12_000;

/** 한 곳에서 1분에 부를 수 있는 횟수. 서버마다 따로 세므로 대략의 제한이다. */
const PER_MINUTE = 10;
const calls = new Map<string, number[]>();
function tooMany(who: string) {
  const now = Date.now();
  for (const [k, v] of calls) if (now - v[v.length - 1] > 60_000) calls.delete(k);
  const recent = (calls.get(who) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= PER_MINUTE) return true;
  calls.set(who, [...recent, now]);
  return false;
}

const fail = (error: "off" | "bad" | "busy" | "failed", status: number) => Response.json({ error }, { status });

/** 고른 답을 받아 추천 이유를 돌려준다. 받은 값은 저장하거나 기록하지 않는다. */
export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return fail("off", 503);
  const from = request.headers.get("sec-fetch-site");
  if (from && from !== "same-origin") return fail("bad", 403);

  const body = await request.text();
  if (body.length > 10_000) return fail("bad", 413);
  let me;
  try { me = readProfile(JSON.parse(body)); } catch { me = null; }
  if (!me) return fail("bad", 400);
  if (tooMany(request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local")) return fail("busy", 429);

  const [top] = match(me);
  const ai = new GoogleGenAI({ apiKey });
  let busy = false;
  for (const model of MODELS) {
    try {
      const answer = await ai.interactions.create(
        {
          model,
          system_instruction: SYSTEM,
          input: promptOf(me, top),
          response_format: { type: "text", mime_type: "application/json", schema: schemaOf(me, top) },
          generation_config: { thinking_level: "low", max_output_tokens: 4000 },
          store: false,
        },
        { timeout: TIMEOUT, maxRetries: 0 },
      );
      const reasons = answer.status === "completed" ? checkReasons(answer.output_text, me, top) : null;
      if (reasons) return Response.json({ reasons });
      console.error("reason: unusable answer", model, answer.status);
    } catch (e) {
      const status = (e as { status?: number }).status;
      console.error("reason: call failed", model, status ?? (e as Error).name);
      if (status === 429) busy = true;
      // 키가 틀렸으면 다른 모델도 똑같이 안 된다
      if (status === 401 || status === 403) break;
    }
  }
  return busy ? fail("busy", 429) : fail("failed", 502);
}
