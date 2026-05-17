"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function Auth() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function send() {
    if (!email) return;
    setBusy(true);
    setErr("");
    const sb = supabaseBrowser();
    const { error } = await sb.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setBusy(false);
    if (error) setErr(error.message);
    else setSent(true);
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <div className="fade" style={{ width: "min(420px,100%)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 28 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 9,
              background: "var(--accent)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#14110e",
              fontWeight: 800,
              fontFamily: "Fraunces, serif",
              fontSize: 20,
            }}
          >
            M
          </div>
          <div>
            <div className="disp" style={{ fontSize: 22, fontWeight: 800 }}>
              Meridian
            </div>
            <div
              className="mono"
              style={{
                fontSize: 10,
                color: "var(--faint)",
                textTransform: "uppercase",
                letterSpacing: "0.14em",
                marginTop: 2,
              }}
            >
              Marketing Studio
            </div>
          </div>
        </div>

        {sent ? (
          <div
            style={{
              background: "var(--panel)",
              border: "1px solid var(--line)",
              borderRadius: 14,
              padding: 24,
              lineHeight: 1.7,
              color: "var(--muted)",
              fontSize: 14,
            }}
          >
            Check <b style={{ color: "var(--text)" }}>{email}</b> — we sent a sign-in
            link. Open it on this device to continue.
          </div>
        ) : (
          <div
            style={{
              background: "var(--panel)",
              border: "1px solid var(--line)",
              borderRadius: 14,
              padding: 24,
            }}
          >
            <div style={{ fontSize: 15, marginBottom: 16, color: "var(--muted)" }}>
              Sign in with your email — no password.
            </div>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="you@company.com"
              style={{
                width: "100%",
                background: "var(--panel2)",
                color: "var(--text)",
                border: "1px solid var(--line)",
                borderRadius: 10,
                padding: "12px 14px",
                fontSize: 14,
                outline: "none",
              }}
            />
            {err && (
              <div style={{ color: "var(--clay)", fontSize: 12, marginTop: 10 }}>
                {err}
              </div>
            )}
            <button
              className="lift"
              onClick={send}
              disabled={busy}
              style={{
                width: "100%",
                marginTop: 14,
                background: "var(--accent)",
                color: "#14110e",
                padding: "12px",
                borderRadius: 999,
                fontWeight: 700,
                fontSize: 14,
              }}
            >
              {busy ? "Sending…" : "Send sign-in link"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
