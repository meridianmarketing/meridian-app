import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { claudeJSON } from "@/lib/anthropic";
import { INGEST_PROMPT } from "@/lib/generators";

export const runtime = "nodejs";

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function POST(req: NextRequest) {
  // auth gate
  const sb = supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  let url = "";
  try {
    ({ url } = await req.json());
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }
  if (!/^https?:\/\//i.test(url)) url = "https://" + url;

  try {
    const r = await fetch(url, {
      headers: { "User-Agent": "MeridianBot/1.0 (+marketing analysis)" },
      redirect: "follow",
    });
    if (!r.ok) throw new Error(`site returned ${r.status}`);
    const html = await r.text();
    const text = stripHtml(html);
    if (text.length < 80) throw new Error("not enough readable content on the page");

    const profile = await claudeJSON(INGEST_PROMPT(url, text), 1500);
    return NextResponse.json({ profile });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "could not read that site" },
      { status: 502 }
    );
  }
}
