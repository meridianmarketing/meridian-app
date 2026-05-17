// The engine. Prompts are richer than the prototype's because the server has a
// real token budget — no need to starve them to avoid truncation.

export type Profile = {
  name: string;
  url?: string;
  industry?: string;
  offering?: string;
  audience?: string;
  goal?: string;
  voice?: string;
  brand_json?: any;
};

export const SECTIONS = [
  "strategy",
  "calendar",
  "social",
  "email",
  "ads",
] as const;
export type Section = (typeof SECTIONS)[number];

export const SECTION_LABEL: Record<Section, string> = {
  strategy: "Strategy",
  calendar: "Content Calendar",
  social: "Social Posts",
  email: "Email Sequence",
  ads: "Ad Copy",
};

function brief(p: Profile): string {
  const b = p.brand_json
    ? `\nLearned from the website:\n${JSON.stringify(p.brand_json)}`
    : "";
  return `Business: ${p.name}
Website: ${p.url || "n/a"}
Industry: ${p.industry || "n/a"}
What they sell: ${p.offering || "n/a"}
Target audience: ${p.audience || "n/a"}
Primary goal: ${p.goal || "n/a"}
Brand voice: ${p.voice || "n/a"}${b}

Ground every claim in the business reality above. Do not invent facts the
website would contradict. Output ONLY valid JSON, no prose, no markdown.`;
}

export const PROMPTS: Record<Section, (p: Profile) => string> = {
  strategy: (p) => `You are a senior B2B/B2C marketing strategist.
${brief(p)}
JSON shape:
{"positioning":"one sharp sentence","insights":["4 audience/market insights"],
"pillars":[{"name":"","why":""}],"channels":[{"channel":"","play":""}],
"kpis":["4 measurable KPIs"]}
4 pillars, 4 channels.`,

  calendar: (p) => `You are a content planner.
${brief(p)}
JSON shape:
{"weeks":[{"label":"Week 1","theme":"","posts":[{"day":"Mon","channel":"","idea":""}]}]}
4 weeks, 4 posts per week, ideas concrete and on-brand.`,

  social: (p) => `You are a senior social copywriter.
${brief(p)}
JSON shape:
{"posts":[{"platform":"","hook":"","body":"2-4 sentences","hashtags":["#x"],"cta":""}]}
6 ready-to-publish posts across the channels that fit this audience.`,

  email: (p) => `You are a lifecycle email marketer.
${brief(p)}
JSON shape:
{"sequence":[{"step":1,"goal":"","subject":"","preview":"","body":"a full short email"}]}
A 5-email nurture sequence that builds toward the primary goal.`,

  ads: (p) => `You are a performance ad copywriter.
${brief(p)}
JSON shape:
{"ads":[{"platform":"","headline":"","primaryText":"","cta":""}]}
6 ads across the paid channels that fit this audience, distinct angles.`,
};

export const INGEST_PROMPT = (url: string, text: string) =>
  `You are analyzing a company's website to build a marketing brand profile.
URL: ${url}

WEBSITE TEXT (may be truncated):
"""
${text.slice(0, 12000)}
"""

Extract the real business. Output ONLY valid JSON, no prose:
{"name":"","industry":"","offering":"one sentence on what they sell",
"audience":"who buys this","voice":"how the brand sounds, in 3-5 words",
"proof_points":["concrete claims/credentials from the site"],
"likely_goal":"the conversion the site is built around"}`;
