// Supabase Edge Function: picks the best-fitting Hueprint colourways for an idea using Claude.
// Deploy:  supabase functions deploy pick-colours --no-verify-jwt
// Secret:  supabase secrets set ANTHROPIC_API_KEY=...   (never put the key in the web page)
import Anthropic from "npm:@anthropic-ai/sdk";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the function's secrets

const schema = {
  type: "object",
  properties: {
    summary: { type: "string", description: "One sentence on the mood the idea needs." },
    picks: {
      type: "array",
      description: "The 3 best-fitting colourways from the library, best first.",
      items: {
        type: "object",
        properties: {
          index: { type: "integer", description: "The colourway's index from the library list." },
          reason: { type: "string", description: "One short sentence on why it fits this idea." },
        },
        required: ["index", "reason"],
        additionalProperties: false,
      },
    },
    custom: {
      type: "object",
      description: "One new colourway made just for this idea.",
      properties: {
        name: { type: "string" },
        colors: {
          type: "array",
          items: {
            type: "object",
            properties: { name: { type: "string" }, hex: { type: "string", description: "#RRGGBB" } },
            required: ["name", "hex"],
            additionalProperties: false,
          },
        },
      },
      required: ["name", "colors"],
      additionalProperties: false,
    },
  },
  required: ["summary", "picks", "custom"],
  additionalProperties: false,
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  let body: { idea?: string; palettes?: [number, string, string, string[]][] };
  try { body = await req.json(); } catch { return json({ error: "Bad JSON" }, 400); }
  const idea = String(body.idea ?? "").trim().slice(0, 500);
  const palettes = Array.isArray(body.palettes) ? body.palettes.slice(0, 400) : [];
  if (!idea || !palettes.length) return json({ error: "Send an idea and the palette list" }, 400);

  const library = palettes.map(([i, name, style, cols]) => `${i}|${name}|${style}|${(cols || []).join(",")}`).join("\n");

  try {
    const response = await client.beta.messages.create({
      model: "claude-opus-5-6",
      max_tokens: 2000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: { type: "json_schema", schema } },
      system:
        "You are a colour designer for Hueprint, a colourway library. Given someone's idea for a website, brand or product, " +
        "choose the 3 colourways from the library that fit it best (think about mood, audience, industry and contrast), " +
        "and invent one new 3-5 colour palette made just for it with real, usable hex codes. Reasons are one short sentence each, " +
        "written to the person. Library lines are: index|name|style|hex codes.\n\nLIBRARY:\n" + library,
      messages: [{ role: "user", content: `My idea: ${idea}` }],
    });
    if (response.stop_reason !== "end_turn") return json({ error: `No answer (${response.stop_reason})` }, 502);
    const text = response.content.find((b: { type: string }) => b.type === "text") as { text: string } | undefined;
    if (!text) return json({ error: "Empty answer" }, 502);
    const out = JSON.parse(text.text);
    out.picks = (out.picks || []).filter((p: { index: number }) => palettes.some(([i]) => i === p.index)).slice(0, 3);
    return json(out);
  } catch (e) {
    console.error(e);
    return json({ error: "AI request failed" }, 502);
  }
});
