import React from "react";

const SCORE_TIERS = [
  { min: 75, bar: "#16A34A", text: "#14532D", bg: "#DCFCE7" },
  { min: 50, bar: "#2563EB", text: "#1E3A8A", bg: "#DBEAFE" },
  { min: 30, bar: "#B45309", text: "#78350F", bg: "#FEF3C7" },
  { min: 0,  bar: "#DC2626", text: "#7F1D1D", bg: "#FEE2E2" },
];

const VERDICT_STYLES = {
  "Strong fit":   { bg: "#DCFCE7", color: "#14532D" },
  "Possible fit": { bg: "#DBEAFE", color: "#1E3A8A" },
  "Weak fit":     { bg: "#FEF3C7", color: "#78350F" },
  "Strong Hire":  { bg: "#DCFCE7", color: "#14532D" },
  "Hire":         { bg: "#DBEAFE", color: "#1E3A8A" },
  "Maybe":        { bg: "#FEF3C7", color: "#78350F" },
  "No Hire":      { bg: "#FEE2E2", color: "#7F1D1D" },
};

function tierFor(n) {
  return SCORE_TIERS.find((t) => n >= t.min) ?? SCORE_TIERS[SCORE_TIERS.length - 1];
}

export default function CandidateCard({ result }) {
  const cosinePct  = Math.round(result.score * 100);
  const displayPct = result.fit_score ?? cosinePct;
  const tier       = tierFor(displayPct);
  const name       = result.metadata?.name ?? result.resume_id;
  const exp        = result.metadata?.years_experience;

  return (
    <div style={{
      background: "var(--surface)",
      border: "1px solid var(--border)",
      borderRadius: "var(--radius)",
      padding: "20px 24px",
      marginBottom: "12px",
      boxShadow: "var(--shadow)",
    }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "16px" }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: "15px", lineHeight: 1.3 }}>{name}</div>
          {exp != null && (
            <div style={{ fontSize: "12px", color: "var(--muted)", marginTop: "3px" }}>
              {exp === 0 ? "New grad" : `${exp} yr${exp !== 1 ? "s" : ""} experience`}
            </div>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "5px", flexShrink: 0 }}>
          {result.verdict && (
            <VerdictBadge verdict={result.verdict} />
          )}
          <div style={{ color: tier.text, lineHeight: 1 }}>
            <span style={{ fontSize: "24px", fontWeight: 800 }}>{displayPct}</span>
            <span style={{ fontSize: "12px", fontWeight: 500, opacity: 0.75 }}>
              {result.fit_score != null ? "/100" : "%"}
            </span>
          </div>
        </div>
      </div>

      {/* Score bar */}
      <div style={{
        marginTop: "14px",
        height: "5px",
        borderRadius: "999px",
        background: "var(--border)",
        overflow: "hidden",
      }}>
        <div style={{
          width: `${displayPct}%`,
          height: "100%",
          borderRadius: "999px",
          background: tier.bar,
          transition: "width .5s ease",
        }} />
      </div>

      {/* Skill chips */}
      {(result.matched_skills?.length > 0 || result.missing_skills?.length > 0) && (
        <div style={{ marginTop: "12px", display: "flex", flexWrap: "wrap", gap: "5px" }}>
          {result.matched_skills?.map((s) => (
            <Chip key={s} label={s} tone="green" />
          ))}
          {result.missing_skills?.map((s) => (
            <Chip key={s} label={s} tone="amber" />
          ))}
        </div>
      )}

      {/* Rationale */}
      {result.rationale && (
        <p style={{
          marginTop: "12px",
          fontSize: "13px",
          color: result.fit_score == null ? "var(--muted)" : "#444",
          fontStyle: result.fit_score == null ? "italic" : "normal",
          lineHeight: 1.6,
          borderTop: "1px solid var(--border)",
          paddingTop: "12px",
        }}>
          {result.rationale}
        </p>
      )}
    </div>
  );
}

function VerdictBadge({ verdict }) {
  const s = VERDICT_STYLES[verdict] ?? { bg: "#F3F4F6", color: "#374151" };
  return (
    <span style={{
      padding: "2px 9px",
      borderRadius: "999px",
      fontSize: "11px",
      fontWeight: 600,
      letterSpacing: ".02em",
      background: s.bg,
      color: s.color,
    }}>
      {verdict}
    </span>
  );
}

function Chip({ label, tone }) {
  const s = tone === "green"
    ? { background: "var(--green-light)", color: "var(--green)" }
    : { background: "var(--amber-light)", color: "var(--amber)" };
  return (
    <span style={{
      display: "inline-block",
      padding: "2px 8px",
      borderRadius: "5px",
      fontSize: "11px",
      fontWeight: 500,
      ...s,
    }}>
      {label}
    </span>
  );
}
