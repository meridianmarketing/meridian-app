// Server-only. The Anthropic key lives in process.env and never reaches the client.
// Runs with a generous token budget, so responses don't truncate the way the
// in-chat prototype did. The resilient parser is kept as defense-in-depth.

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-20250514";

export async function claudeJSON(prompt: string, maxTokens = 3000): Promise<any> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY as string,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: maxTokens,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  const data = await res.json();
  if (!res.ok || !Array.isArray(data?.content)) {
    throw new Error(data?.error?.message || `Anthropic error (${res.status})`);
  }
  const text = data.content
    .map((b: any) => (b.type === "text" ? b.text : ""))
    .join("");

  const parsed = parseLoose(text);
  if (!parsed) throw new Error("Model did not return parseable JSON");
  return parsed;
}

function balance(s: string): string {
  let inStr = false,
    esc = false;
  const stack: string[] = [];
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === "\\") esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = true;
    else if (ch === "{") stack.push("}");
    else if (ch === "[") stack.push("]");
    else if (ch === "}" || ch === "]") stack.pop();
  }
  let out = s;
  if (inStr) out += '"';
  out = out.replace(/,\s*$/, "");
  while (stack.length) out += stack.pop();
  return out.replace(/,\s*([}\]])/g, "$1");
}

function parseLoose(raw: string): any {
  let t = String(raw || "")
    .replace(/```json/gi, "")
    .replace(/```/g, "");
  const start = t.indexOf("{");
  if (start < 0) return null;
  t = t.slice(start);
  const last = t.lastIndexOf("}");
  const candidates = [t];
  if (last > 0) candidates.push(t.slice(0, last + 1));
  for (const c of candidates) {
    try {
      return JSON.parse(c);
    } catch {}
  }
  let cut = t.length;
  for (let i = 0; i < 240 && cut > 24; i++) {
    cut -= Math.max(1, Math.floor(cut * 0.025));
    try {
      return JSON.parse(balance(t.slice(0, cut)));
    } catch {}
  }
  return null;
}
