import { supabaseServer } from "@/lib/supabase/server";
import Auth from "@/components/Auth";
import Studio from "@/components/Studio";

export const dynamic = "force-dynamic";

export default async function Home() {
  const sb = supabaseServer();
  const {
    data: { user },
  } = await sb.auth.getUser();

  if (!user) return <Auth />;

  const { data: businesses } = await sb
    .from("businesses")
    .select("*")
    .order("created_at", { ascending: true });

  const ids = (businesses || []).map((b) => b.id);
  let assets: any[] = [];
  if (ids.length) {
    const { data } = await sb.from("assets").select("*").in("business_id", ids);
    assets = data || [];
  }

  return (
    <Studio
      email={user.email || ""}
      initialBusinesses={businesses || []}
      initialAssets={assets}
    />
  );
}
