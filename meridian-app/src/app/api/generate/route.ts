import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { claudeJSON } from "@/lib/anthropic";
import { PROMPTS, SECTIONS, type Section, type Profile } from "@/lib/generators";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const sb = supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  let businessId = "";
  let section = "" as Section;
  try {
    const body = await req.json();
    businessId = body.businessId;
    section = body.section;
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }
  if (!SECTIONS.includes(section))
    return NextResponse.json({ error: "unknown section" }, { status: 400 });

  // load the business (RLS guarantees it belongs to this user)
  const { data: biz, error: be } = await sb
    .from("businesses")
    .select("*")
    .eq("id", businessId)
    .single();
  if (be || !biz)
    return NextResponse.json({ error: "business not found" }, { status: 404 });

  const profile: Profile = {
    name: biz.name,
    url: biz.url,
    industry: biz.industry,
    offering: biz.offering,
    audience: biz.audience,
    goal: biz.goal,
    voice: biz.voice,
    brand_json: biz.brand_json,
  };

  try {
    const data = await claudeJSON(PROMPTS[section](profile), 3500);
    const { error: ue } = await sb.from("assets").upsert(
      {
        business_id: businessId,
        section,
        data,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "business_id,section" }
    );
    if (ue) throw new Error(ue.message);
    return NextResponse.json({ section, data });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || "generation failed" },
      { status: 502 }
    );
  }
}
