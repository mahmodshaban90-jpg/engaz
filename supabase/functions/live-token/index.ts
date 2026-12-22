// بيدي متصفح الزائر تصريح مؤقت لمكالمة واحدة مع التميمة. مفتاح جوجل بيفضل هنا ومابيوصلش للموقع.
import { PROMPT, TOOLS } from "./character.ts";

const SITE = "https://mahmodshaban90-jpg.github.io";
const MODEL = Deno.env.get("LIVE_MODEL") ?? "gemini-live-1";
const VOICE = Deno.env.get("LIVE_VOICE") ?? "Mako";
// شبكات الموبايل بتدي ناس كتير نفس العنوان، فالحد للعنوان الواحد واسع
const MINUTES = 5, PER_CALLER = 20, PER_DAY = Number(Deno.env.get("LIVE_PER_DAY") ?? 60);
// شروط جوجل: الباقة المجانية ممنوعة لزوار أوروبا وبريطانيا وسويسرا
const PAID_ONLY = new Set("AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO CH GB".split(" "));

const cors = { "access-control-allow-origin": SITE, "access-control-allow-headers": "apikey, content-type", "access-control-allow-methods": "POST", vary: "origin" };
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...cors, "content-type": "application/json", "cache-control": "no-store" } });

const hash = async (s: string) => {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST" || req.headers.get("origin") !== SITE) return reply(403, { error: "origin" });

  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key) return reply(503, { error: "off" });
  if (Deno.env.get("LIVE_PAID") !== "1" && PAID_ONLY.has(req.headers.get("cf-ipcountry") ?? "")) return reply(403, { error: "region" });

  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
  const gate = await fetch(`${Deno.env.get("SUPABASE_URL")}/rest/v1/rpc/live_start`, {
    method: "POST",
    headers: { apikey: service, authorization: `Bearer ${service}`, "content-type": "application/json" },
    body: JSON.stringify({ p_caller: await hash(service.slice(-16) + ip), p_per_caller: PER_CALLER, p_per_day: PER_DAY }),
  });
  if (!gate.ok) { console.error("gate", gate.status, await gate.text()); return reply(500, { error: "gate" }); }
  const verdict = await gate.json();
  if (verdict !== "ok") return reply(429, { error: verdict });

  const now = Date.now();
  const r = await fetch("https://generativelanguage.googleapis.com/v1beta/auth_tokens", {
    method: "POST",
    headers: { "x-goog-api-key": key, "content-type": "application/json" },
    body: JSON.stringify({
      uses: 1,
      newSessionExpireTime: new Date(now + 60_000).toISOString(),
      expireTime: new Date(now + MINUTES * 60_000).toISOString(),
      // الإعدادات مقفولة في التصريح، فمحدش يقدر يستعمله في حاجة غير التميمة
      bidiGenerateContentSetup: {
        model: `models/${MODEL}`,
        generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } } },
        systemInstruction: { parts: [{ text: PROMPT }] },
        tools: [{ functionDeclarations: TOOLS }],
        realtimeInputConfig: { automaticActivityDetection: { silenceDurationMs: 600 } },
        outputAudioTranscription: {},
      },
    }),
  });
  if (!r.ok) { console.error("google", r.status, (await r.text()).slice(0, 500)); return reply(502, { error: "google" }); }
  return reply(200, { token: (await r.json()).name, model: MODEL, seconds: MINUTES * 60 });
});
