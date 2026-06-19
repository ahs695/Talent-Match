import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { addResume, uploadResume, deleteResume } from "../api.js";
import { SectionLabel, EmptyHint, addRowStyle, inputStyle, primaryBtnStyle, ghostBtnStyle } from "../ui.jsx";

export default function ResumesPanel({ resumes, onResumeAdded, onResumeDeleted }) {
  const [modalOpen, setModalOpen]   = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    setDeletingId(id);
    try {
      await deleteResume(id);
    } catch (err) {
      if (!err.message?.toLowerCase().includes("not found")) throw err;
    } finally {
      setDeletingId(null);
    }
    onResumeDeleted(id);
  };

  return (
    <section>
      <SectionLabel>Resumes</SectionLabel>

      {resumes.length === 0 && (
        <EmptyHint>No resumes yet. Add one below.</EmptyHint>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "2px", marginBottom: "4px" }}>
        {resumes.map((r) => (
          <ResumeRow
            key={r.id}
            resume={r}
            deleting={deletingId === r.id}
            onDelete={(e) => handleDelete(r.id, e)}
          />
        ))}
      </div>

      <button onClick={() => setModalOpen(true)} style={{ ...addRowStyle, marginTop: "4px" }}>
        <span style={{ fontSize: "15px", lineHeight: 1 }}>+</span> Add resume
      </button>

      {modalOpen && (
        <AddResumeModal
          onClose={() => setModalOpen(false)}
          onSaved={async () => { setModalOpen(false); await onResumeAdded(); }}
        />
      )}
    </section>
  );
}

// ── Modal ──────────────────────────────────────────────────────────────────

function AddResumeModal({ onClose, onSaved }) {
  const [name, setName]       = useState("");
  const [years, setYears]     = useState("");
  const [tab, setTab]         = useState("paste"); // "paste" | "upload"
  const [text, setText]       = useState("");
  const [file, setFile]       = useState(null);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState("");
  const fileRef               = useRef(null);

  // Close on Escape
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const yearsNum = years === "" ? undefined : parseInt(years, 10);
  const canSave  = name.trim() && (tab === "paste" ? text.trim() : file !== null);

  const handleSave = async () => {
    if (!canSave) return;
    setSaving(true); setError("");
    try {
      const meta = yearsNum != null && !isNaN(yearsNum) ? { years_experience: yearsNum } : {};
      if (tab === "paste") {
        await addResume(name.trim(), text.trim(), meta);
      } else {
        await uploadResume(file, name.trim(), yearsNum != null && !isNaN(yearsNum) ? yearsNum : undefined);
      }
      onSaved();
    } catch (e) {
      setError(e.message);
      setSaving(false);
    }
  };

  const handleFileChange = (e) => {
    setFile(e.target.files?.[0] ?? null);
    e.target.value = "";
  };

  return createPortal(
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0,
        background: "rgba(0,0,0,.35)",
        display: "flex", alignItems: "center", justifyContent: "center",
        zIndex: 1000,
        padding: "24px",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%", maxWidth: "480px",
          background: "var(--surface)",
          borderRadius: "12px",
          boxShadow: "0 8px 32px rgba(0,0,0,.18)",
          display: "flex", flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "18px 20px 14px",
          borderBottom: "1px solid var(--border)",
        }}>
          <span style={{ fontWeight: 700, fontSize: "15px" }}>Add Resume</span>
          <button onClick={onClose} style={{
            background: "none", border: "none",
            fontSize: "20px", color: "var(--muted)",
            cursor: "pointer", lineHeight: 1, padding: "0 2px",
          }}>×</button>
        </div>

        {/* Body */}
        <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "14px" }}>
          {/* Name */}
          <div>
            <label style={labelStyle}>Name <Required /></label>
            <input
              placeholder="e.g. Jane Smith"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={inputStyle}
              autoFocus
            />
          </div>

          {/* Years of experience */}
          <div>
            <label style={labelStyle}>Years of experience <span style={{ color: "var(--muted)", fontWeight: 400 }}>(optional)</span></label>
            <input
              type="number"
              min="0"
              max="50"
              placeholder="e.g. 5"
              value={years}
              onChange={(e) => setYears(e.target.value)}
              style={{ ...inputStyle, width: "120px" }}
            />
          </div>

          {/* Divider + tab toggle */}
          <div>
            <label style={labelStyle}>Resume content <Required /></label>
            <div style={{ display: "flex", gap: "0", marginBottom: "12px", border: "1px solid var(--border)", borderRadius: "7px", overflow: "hidden" }}>
              {[["paste", "Paste text"], ["upload", "Upload file"]].map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => { setTab(key); setError(""); }}
                  style={{
                    flex: 1, padding: "8px",
                    border: "none",
                    background: tab === key ? "var(--accent)" : "transparent",
                    color: tab === key ? "#fff" : "var(--muted)",
                    fontWeight: tab === key ? 600 : 400,
                    fontSize: "13px",
                    cursor: "pointer",
                    transition: "background .15s, color .15s",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            {tab === "paste" ? (
              <textarea
                placeholder="Paste the full resume text here…"
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={7}
                style={{ ...inputStyle, resize: "vertical" }}
              />
            ) : (
              <div>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf,.txt,.docx"
                  onChange={handleFileChange}
                  style={{ display: "none" }}
                />
                <button
                  onClick={() => fileRef.current?.click()}
                  style={{
                    width: "100%", padding: "28px 16px",
                    border: `2px dashed ${file ? "var(--accent)" : "var(--border)"}`,
                    borderRadius: "8px",
                    background: file ? "var(--accent-light)" : "var(--bg)",
                    color: file ? "var(--accent)" : "var(--muted)",
                    cursor: "pointer",
                    fontSize: "13px",
                    fontWeight: file ? 600 : 400,
                    display: "flex", flexDirection: "column",
                    alignItems: "center", gap: "6px",
                    transition: "border-color .15s, background .15s",
                  }}
                >
                  <span style={{ fontSize: "22px" }}>↑</span>
                  {file ? file.name : "Click to choose a file"}
                  {!file && <span style={{ fontSize: "11px", opacity: 0.7 }}>PDF, DOCX, or TXT · max 5 MB</span>}
                </button>
                {file && (
                  <button
                    onClick={() => setFile(null)}
                    style={{
                      marginTop: "6px", background: "none", border: "none",
                      color: "var(--muted)", fontSize: "12px", cursor: "pointer",
                    }}
                  >
                    Remove file
                  </button>
                )}
              </div>
            )}
          </div>

          {error && (
            <p style={{ color: "var(--red)", fontSize: "12px", margin: 0 }}>{error}</p>
          )}
        </div>

        {/* Footer */}
        <div style={{
          display: "flex", justifyContent: "flex-end", gap: "8px",
          padding: "14px 20px",
          borderTop: "1px solid var(--border)",
        }}>
          <button onClick={onClose} style={ghostBtnStyle}>Cancel</button>
          <button
            onClick={handleSave}
            disabled={!canSave || saving}
            style={primaryBtnStyle(!canSave || saving)}
          >
            {saving ? "Saving…" : "Save resume"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

// ── Resume row ─────────────────────────────────────────────────────────────

function ResumeRow({ resume, deleting, onDelete }) {
  const [hovered, setHovered] = useState(false);
  const exp = resume.metadata?.years_experience;
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "flex", alignItems: "center", gap: "8px",
        padding: "7px 10px", borderRadius: "7px",
        background: hovered ? "#F0F0EE" : "transparent",
        transition: "background .1s",
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: "13px", fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {resume.name}
        </div>
        {exp != null && (
          <div style={{ fontSize: "11px", color: "var(--muted)", marginTop: "1px" }}>
            {exp === 0 ? "New grad" : `${exp} yr${exp !== 1 ? "s" : ""} exp`}
          </div>
        )}
      </div>
      {(hovered || deleting) && (
        <button
          onClick={onDelete}
          disabled={deleting}
          title="Delete resume"
          style={{
            background: "none", border: "none", padding: "2px 5px",
            color: "var(--muted)", cursor: "pointer", fontSize: "15px",
            borderRadius: "4px", lineHeight: 1, flexShrink: 0,
            opacity: deleting ? 0.4 : 1,
          }}
        >
          ×
        </button>
      )}
    </div>
  );
}

const labelStyle = {
  display: "block",
  fontSize: "12px",
  fontWeight: 600,
  color: "var(--text)",
  marginBottom: "6px",
};

function Required() {
  return <span style={{ color: "var(--red)", marginLeft: "2px" }}>*</span>;
}
