"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

const SECTIONS = ["strategy", "calendar", "social", "email", "ads"] as const;
const LABEL: Record<string, string> = {
  strategy: "Strategy",
  calendar: "Calendar",
  social: "Social",
  email: "Email",
  ads: "Ads",
};
type Biz = any;

function toText(section: string, d: any): string {
  try {
    if (section === "strategy")
      return `# STRATEGY\n\nPositioning: ${d.positioning}\n\nInsights:\n${(d.insights || [])
        .map((x: string) => "- " + x)
        .join("\n")}\n\nPillars:\n${(d.pillars || [])
        .map((p: any) => `- ${p.name}: ${p.why}`)
        .join("\n")}\n\nChannels:\n${(d.channels || [])
        .map((c: any) => `- ${c.channel}: ${c.play}`)
        .join("\n")}\n\nKPIs:\n${(d.kpis || []).map((x: string) => "- " + x).join("\n")}`;
    if (section === "calendar")
      return `# CALENDAR\n${(d.weeks || [])
        .map(
          (w: any) =>
            `\n${w.label} — ${w.theme}\n${(w.posts || [])
              .map((p: any) => `  ${p.day} · ${p.channel}: ${p.idea}`)
              .join("\n")}`
        )
        .join("\n")}`;
    if (section === "social")
      return `# SOCIAL\n${(d.posts || [])
        .map(
          (p: any, i: number) =>
            `\n[${i + 1}] ${p.platform}\n${p.hook}\n${p.body}\n${(p.hashtags || []).join(
              " "
            )}\nCTA: ${p.cta}`
        )
        .join("\n")}`;
    if (section === "email")
      return `# EMAIL\n${(d.sequence || [])
        .map(
          (m: any) =>
            `\nEmail ${m.step} (${m.goal})\nSubject: ${m.subject}\nPreview: ${m.preview}\n${m.body}`
        )
        .join("\n")}`;
    if (section === "ads")
      return `# ADS\n${(d.ads || [])
        .map(
          (a: any, i: number) =>
            `\n[${i + 1}] ${a.platform}\nHeadline: ${a.headline}\n${a.primaryText}\nCTA: ${a.cta}`
        )
        .join("\n")}`;
  } catch {}
  return "";
}

export default function Studio({
  email,
  initialBusinesses,
  initialAssets,
}: {
  email: string;
  initialBusinesses: Biz[];
  initialAssets: any[];
}) {
  const sb = supabaseBrowser();
  const [bizs, setBizs] = useState<Biz[]>(initialBusinesses);
  const [assets, setAssets] = useState<any[]>(initialAssets);
  const [activeId, setActiveId] = useState<string | null>(
    initialBusinesses[0]?.id || null
  );
  const [adding, setAdding] = useState(initialBusinesses.length === 0);
  const [tab, setTab] = useState<string>("strategy");
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [err, setErr] = useState<Record<string, string>>({});

  const active = bizs.find((b) => b.id === activeId) || null;
  const assetFor = (bid: string, s: string) =>
    assets.find((a) => a.business_id === bid && a.section === s);

  async function signOut() {
    await sb.auth.signOut();
    location.reload();
  }

  async function addBusiness(profile: any) {
    const { data, error } = await sb
      .from("businesses")
      .insert(profile)
      .select()
      .single();
    if (error) {
      alert(error.message);
      return;
    }
    setBizs((b) => [...b, data]);
    setActiveId(data.id);
    setAdding(false);
    setTab("strategy");
  }

  async function removeBusiness(id: string) {
    await sb.from("businesses").delete().eq("id", id);
    const next = bizs.filter((b) => b.id !== id);
    setBizs(next);
    if (activeId === id) setActiveId(next[0]?.id || null);
  }

  async function generate(section: string) {
    if (!active) return;
    const k = active.id + "_" + section;
    setBusy((b) => ({ ...b, [k]: true }));
    setErr((e) => ({ ...e, [k]: "" }));
    try {
      const r = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessId: active.id, section }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "failed");
      setAssets((a) => [
        ...a.filter(
          (x) => !(x.business_id === active.id && x.section === section)
        ),
        { business_id: active.id, section, data: j.data },
      ]);
    } catch (e: any) {
      setErr((er) => ({ ...er, [k]: e?.message || "generation failed" }));
    } finally {
      setBusy((b) => ({ ...b, [k]: false }));
    }
  }

  async function runAll() {
    for (const s of SECTIONS) {
      setTab(s);
      // eslint-disable-next-line no-await-in-loop
      await generate(s);
    }
  }

  function copy(text: string) {
    navigator.clipboard?.writeText(text).catch(() => {});
  }
  function exportAll() {
    if (!active) return;
    const head = `MARKETING PLAN — ${active.name}\n${active.url || ""}\nGoal: ${
      active.goal || ""
    }\n${"=".repeat(46)}\n`;
    const body = SECTIONS.filter((s) => assetFor(active.id, s))
      .map((s) => toText(s, assetFor(active.id, s).data))
      .join("\n\n" + "—".repeat(36) + "\n\n");
    copy(head + "\n" + body);
    alert("Full plan copied to clipboard.");
  }

  return (
    <div style={{ minHeight: "100vh" }}>
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "18px 28px",
          borderBottom: "1px solid var(--line)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 7,
              background: "var(--accent)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#14110e",
              fontWeight: 800,
              fontFamily: "Fraunces,serif",
            }}
          >
            M
          </div>
          <span className="disp" style={{ fontWeight: 800, fontSize: 18 }}>
            Meridian
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span className="mono" style={{ fontSize: 11, color: "var(--faint)" }}>
            {email}
          </span>
          <button
            onClick={signOut}
            style={{
              background: "transparent",
              color: "var(--muted)",
              fontSize: 12,
            }}
          >
            Sign out
          </button>
        </div>
      </header>

      <div style={{ display: "flex", minHeight: "calc(100vh - 61px)" }}>
        <aside
          style={{
            width: 250,
            borderRight: "1px solid var(--line)",
            padding: "18px 14px",
            flexShrink: 0,
          }}
        >
          <button
            className="lift"
            onClick={() => setAdding(true)}
            style={{
              width: "100%",
              background: "var(--text)",
              color: "#14110e",
              padding: "10px",
              borderRadius: 999,
              fontWeight: 700,
              fontSize: 13,
              marginBottom: 16,
            }}
          >
            + New business
          </button>
          {bizs.map((b) => (
            <div
              key={b.id}
              onClick={() => {
                setActiveId(b.id);
                setAdding(false);
              }}
              className="lift"
              style={{
                padding: "11px 12px",
                borderRadius: 11,
                cursor: "pointer",
                marginBottom: 5,
                background:
                  b.id === activeId && !adding ? "var(--panel2)" : "transparent",
                border: `1px solid ${
                  b.id === activeId && !adding ? "var(--line)" : "transparent"
                }`,
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span
                style={{
                  fontWeight: 600,
                  fontSize: 13.5,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {b.name}
              </span>
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  removeBusiness(b.id);
                }}
                style={{ color: "var(--faint)", fontSize: 15 }}
              >
                ×
              </span>
            </div>
          ))}
        </aside>

        <main style={{ flex: 1, minWidth: 0 }}>
          {adding ? (
            <AddBusiness onAdd={addBusiness} />
          ) : !active ? (
            <div style={{ padding: 60, color: "var(--faint)" }}>
              Add a business to begin.
            </div>
          ) : (
            <div style={{ padding: "30px 40px 60px" }} className="fade">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  flexWrap: "wrap",
                  gap: 14,
                }}
              >
                <div>
                  <h2
                    className="disp"
                    style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.02em" }}
                  >
                    {active.name}
                  </h2>
                  <div
                    style={{
                      color: "var(--muted)",
                      fontSize: 13.5,
                      marginTop: 6,
                      maxWidth: 560,
                      lineHeight: 1.6,
                    }}
                  >
                    {active.offering} {active.url ? `· ${active.url}` : ""}
                  </div>
                  <div
                    className="mono"
                    style={{ fontSize: 11, color: "var(--accent)", marginTop: 10 }}
                  >
                    ◆ {active.goal}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    className="lift"
                    onClick={exportAll}
                    style={{
                      background: "transparent",
                      color: "var(--text)",
                      border: "1px solid var(--line)",
                      padding: "10px 16px",
                      borderRadius: 999,
                      fontWeight: 700,
                      fontSize: 13,
                    }}
                  >
                    ↓ Export
                  </button>
                  <button
                    className="lift"
                    onClick={runAll}
                    style={{
                      background: "var(--text)",
                      color: "#14110e",
                      padding: "10px 18px",
                      borderRadius: 999,
                      fontWeight: 700,
                      fontSize: 13,
                    }}
                  >
                    ⚡ Run full plan
                  </button>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: 4,
                  marginTop: 26,
                  borderBottom: "1px solid var(--line)",
                  overflowX: "auto",
                }}
              >
                {SECTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => setTab(s)}
                    style={{
                      background: "transparent",
                      color: tab === s ? "var(--text)" : "var(--faint)",
                      padding: "11px 15px",
                      fontSize: 13.5,
                      fontWeight: 600,
                      borderBottom: `2px solid ${
                        tab === s ? "var(--accent)" : "transparent"
                      }`,
                      marginBottom: -1,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {LABEL[s]}
                    {assetFor(active.id, s) && (
                      <span style={{ color: "var(--accent)", marginLeft: 6, fontSize: 9 }}>
                        ●
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <SectionView
                key={tab}
                section={tab}
                asset={assetFor(active.id, tab)}
                busy={!!busy[active.id + "_" + tab]}
                err={err[active.id + "_" + tab]}
                onGenerate={() => generate(tab)}
                onCopy={(t) => copy(t)}
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function AddBusiness({ onAdd }: { onAdd: (p: any) => void }) {
  const [url, setUrl] = useState("");
  const [learning, setLearning] = useState(false);
  const [f, setF] = useState({
    name: "",
    industry: "",
    offering: "",
    audience: "",
    goal: "Generate qualified leads",
    voice: "",
    brand_json: null as any,
  });
  const [note, setNote] = useState("");

  async function learn() {
    if (!url) return;
    setLearning(true);
    setNote("Reading the website…");
    try {
      const r = await fetch("/api/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "could not read site");
      const p = j.profile;
      setF((s) => ({
        ...s,
        name: p.name || s.name,
        industry: p.industry || s.industry,
        offering: p.offering || s.offering,
        audience: p.audience || s.audience,
        voice: p.voice || s.voice,
        goal: p.likely_goal || s.goal,
        brand_json: p,
      }));
      setNote("Learned from the site — review and adjust below, then add.");
    } catch (e: any) {
      setNote(e?.message || "Could not read that site — fill the fields manually.");
    } finally {
      setLearning(false);
    }
  }

  const ready = f.name && f.offering;
  const inp = {
    width: "100%",
    background: "var(--panel2)",
    color: "var(--text)",
    border: "1px solid var(--line)",
    borderRadius: 10,
    padding: "11px 13px",
    fontSize: 14,
    outline: "none",
    marginTop: 7,
  } as const;
  const lab = {
    fontSize: 11,
    color: "var(--muted)",
    textTransform: "uppercase",
    letterSpacing: "0.1em",
  } as const;

  return (
    <div
      className="fade"
      style={{ padding: "40px 40px 60px", maxWidth: 640 }}
    >
      <h2 className="disp" style={{ fontSize: 30, fontWeight: 800 }}>
        Add a business
      </h2>
      <p style={{ color: "var(--muted)", fontSize: 14, marginTop: 8, lineHeight: 1.6 }}>
        Paste the website — the studio reads it and grounds the whole plan in the
        real business. You can adjust anything before adding.
      </p>

      <div style={{ display: "flex", gap: 10, marginTop: 22 }}>
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="company.com"
          style={{ ...inp, marginTop: 0 }}
        />
        <button
          className="lift"
          onClick={learn}
          disabled={learning}
          style={{
            background: "var(--accent)",
            color: "#14110e",
            padding: "0 20px",
            borderRadius: 10,
            fontWeight: 700,
            fontSize: 13,
            whiteSpace: "nowrap",
          }}
        >
          {learning ? "Reading…" : "Learn from site"}
        </button>
      </div>
      {note && (
        <div
          style={{
            fontSize: 12.5,
            color: "var(--muted)",
            marginTop: 10,
            lineHeight: 1.5,
          }}
        >
          {note}
        </div>
      )}

      <div style={{ marginTop: 22, display: "grid", gap: 16 }}>
        <div>
          <div style={lab}>Business name</div>
          <input
            style={inp}
            value={f.name}
            onChange={(e) => setF({ ...f, name: e.target.value })}
          />
        </div>
        <div>
          <div style={lab}>What it sells</div>
          <input
            style={inp}
            value={f.offering}
            onChange={(e) => setF({ ...f, offering: e.target.value })}
          />
        </div>
        <div>
          <div style={lab}>Audience</div>
          <input
            style={inp}
            value={f.audience}
            onChange={(e) => setF({ ...f, audience: e.target.value })}
          />
        </div>
        <div>
          <div style={lab}>Industry</div>
          <input
            style={inp}
            value={f.industry}
            onChange={(e) => setF({ ...f, industry: e.target.value })}
          />
        </div>
        <div>
          <div style={lab}>Primary goal</div>
          <input
            style={inp}
            value={f.goal}
            onChange={(e) => setF({ ...f, goal: e.target.value })}
          />
        </div>
        <div>
          <div style={lab}>Brand voice</div>
          <input
            style={inp}
            value={f.voice}
            onChange={(e) => setF({ ...f, voice: e.target.value })}
          />
        </div>
      </div>

      <button
        className="lift"
        disabled={!ready}
        onClick={() => ready && onAdd({ ...f, url })}
        style={{
          marginTop: 22,
          background: ready ? "var(--accent)" : "var(--panel2)",
          color: ready ? "#14110e" : "var(--faint)",
          padding: "13px 24px",
          borderRadius: 999,
          fontWeight: 700,
          fontSize: 14,
          cursor: ready ? "pointer" : "not-allowed",
        }}
      >
        Add business →
      </button>
    </div>
  );
}

function SectionView({
  section,
  asset,
  busy,
  err,
  onGenerate,
  onCopy,
}: {
  section: string;
  asset: any;
  busy: boolean;
  err?: string;
  onGenerate: () => void;
  onCopy: (t: string) => void;
}) {
  const has = !!asset;
  return (
    <div className="fade" style={{ marginTop: 26 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 18,
        }}
      >
        <h3 className="disp" style={{ fontSize: 22, fontWeight: 700 }}>
          {LABEL[section]}
        </h3>
        <div style={{ display: "flex", gap: 9 }}>
          {has && !busy && (
            <button
              className="lift"
              onClick={() => onCopy(toText(section, asset.data))}
              style={{
                background: "transparent",
                color: "var(--text)",
                border: "1px solid var(--line)",
                padding: "9px 15px",
                borderRadius: 999,
                fontWeight: 700,
                fontSize: 13,
              }}
            >
              Copy
            </button>
          )}
          <button
            className="lift"
            onClick={onGenerate}
            disabled={busy}
            style={{
              background: busy
                ? "var(--panel2)"
                : has
                ? "transparent"
                : "var(--accent)",
              color: busy ? "var(--muted)" : has ? "var(--muted)" : "#14110e",
              border: has && !busy ? "1px solid var(--line)" : "none",
              padding: "9px 17px",
              borderRadius: 999,
              fontWeight: 700,
              fontSize: 13,
            }}
          >
            {busy ? "Working…" : has ? "↻ Regenerate" : "✦ Generate"}
          </button>
        </div>
      </div>

      {err && (
        <div
          style={{
            background: "rgba(232,116,79,0.12)",
            border: "1px solid rgba(232,116,79,0.3)",
            color: "var(--clay)",
            padding: "12px 15px",
            borderRadius: 10,
            fontSize: 13,
            marginBottom: 16,
          }}
        >
          {err}
        </div>
      )}

      {busy && (
        <div style={{ color: "var(--faint)", fontSize: 13, padding: "30px 0" }}>
          Generating, grounded in this business…
        </div>
      )}

      {!busy && !has && !err && (
        <div
          style={{
            border: "1px dashed var(--line)",
            borderRadius: 14,
            padding: "44px 24px",
            textAlign: "center",
            color: "var(--faint)",
            fontSize: 13.5,
          }}
        >
          Hit Generate — the server creates this from the real business.
        </div>
      )}

      {!busy && has && (
        <pre
          className="mono"
          style={{
            background: "var(--panel)",
            border: "1px solid var(--line)",
            borderRadius: 14,
            padding: 20,
            fontSize: 12.5,
            color: "var(--muted)",
            whiteSpace: "pre-wrap",
            lineHeight: 1.65,
            overflowX: "auto",
          }}
        >
          {toText(section, asset.data)}
        </pre>
      )}
    </div>
  );
}
