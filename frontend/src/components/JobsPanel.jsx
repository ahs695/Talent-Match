import React, { useState } from "react";
import { addJob, deleteJob } from "../api.js";
import { SectionLabel, EmptyHint, inputStyle, addRowStyle, primaryBtnStyle, ghostBtnStyle } from "../ui.jsx";

export default function JobsPanel({ jobs, selectedJobId, onSelect, onJobAdded, onJobDeleted }) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle]       = useState("");
  const [text, setText]         = useState("");
  const [saving, setSaving]     = useState(false);
  const [saveError, setSaveError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const handleSave = async () => {
    if (!title.trim() || !text.trim()) return;
    setSaving(true);
    setSaveError("");
    try {
      await addJob(title.trim(), text.trim());
      setTitle(""); setText(""); setShowForm(false);
      await onJobAdded();
    } catch (e) {
      setSaveError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    setDeletingId(id);
    try {
      await deleteJob(id);
    } catch (err) {
      if (!err.message?.toLowerCase().includes("not found")) throw err;
      // 404 means already gone — fall through and remove from UI
    } finally {
      setDeletingId(null);
    }
    onJobDeleted(id);
  };

  const cancelForm = () => { setShowForm(false); setTitle(""); setText(""); setSaveError(""); };

  return (
    <section>
      <SectionLabel>Jobs</SectionLabel>

      {jobs.length === 0 && !showForm && (
        <EmptyHint>No jobs yet. Add one or seed demo data.</EmptyHint>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "2px", marginBottom: "4px" }}>
        {jobs.map((job) => (
          <JobRow
            key={job.id}
            job={job}
            selected={job.id === selectedJobId}
            deleting={deletingId === job.id}
            onClick={() => onSelect(job.id)}
            onDelete={(e) => handleDelete(job.id, e)}
          />
        ))}
      </div>

      {showForm ? (
        <InlineForm
          titleValue={title} onTitleChange={setTitle}
          textValue={text} onTextChange={setText}
          saving={saving} error={saveError}
          onSave={handleSave} onCancel={cancelForm}
          titlePlaceholder="Job title"
          textPlaceholder="Paste the full job description…"
          saveLabel="Save job"
        />
      ) : (
        <button onClick={() => setShowForm(true)} style={addRowStyle}>
          <PlusIcon /> Add a job
        </button>
      )}
    </section>
  );
}

function JobRow({ job, selected, deleting, onClick, onDelete }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "flex", alignItems: "center", gap: "8px",
        padding: "7px 10px", borderRadius: "7px", cursor: "pointer",
        background: selected ? "var(--accent-light)" : hovered ? "#F0F0EE" : "transparent",
        borderLeft: `3px solid ${selected ? "var(--accent)" : "transparent"}`,
        transition: "background .1s",
        userSelect: "none",
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: "13px", fontWeight: selected ? 600 : 500,
          color: selected ? "var(--accent)" : "var(--text)",
          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
        }}>
          {job.metadata?.title ?? job.id}
        </div>
        {job.metadata?.department && (
          <div style={{ fontSize: "11px", color: "var(--muted)", marginTop: "1px" }}>
            {job.metadata.department}
          </div>
        )}
      </div>
      {(hovered || deleting) && (
        <DeleteBtn onClick={onDelete} disabled={deleting} />
      )}
    </div>
  );
}

function InlineForm({ titleValue, onTitleChange, textValue, onTextChange, saving, error, onSave, onCancel, titlePlaceholder, textPlaceholder, saveLabel }) {
  return (
    <div style={{
      marginTop: "4px", padding: "12px",
      background: "var(--bg)", borderRadius: "8px",
      border: "1px solid var(--border)",
    }}>
      <input
        placeholder={titlePlaceholder}
        value={titleValue}
        onChange={(e) => onTitleChange(e.target.value)}
        style={inputStyle}
        autoFocus
      />
      <textarea
        placeholder={textPlaceholder}
        value={textValue}
        onChange={(e) => onTextChange(e.target.value)}
        rows={5}
        style={{ ...inputStyle, resize: "vertical", marginTop: "8px" }}
      />
      {error && <p style={{ color: "var(--red)", fontSize: "12px", marginTop: "4px" }}>{error}</p>}
      <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
        <button
          onClick={onSave}
          disabled={saving || !titleValue.trim() || !textValue.trim()}
          style={primaryBtnStyle(saving || !titleValue.trim() || !textValue.trim())}
        >
          {saving ? "Saving…" : saveLabel}
        </button>
        <button onClick={onCancel} style={ghostBtnStyle}>Cancel</button>
      </div>
    </div>
  );
}

function DeleteBtn({ onClick, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title="Delete"
      style={{
        background: "none", border: "none", padding: "2px 5px",
        color: "var(--muted)", cursor: "pointer", fontSize: "15px",
        borderRadius: "4px", lineHeight: 1, flexShrink: 0,
        opacity: disabled ? 0.4 : 1,
      }}
    >
      ×
    </button>
  );
}

function PlusIcon() {
  return <span style={{ fontSize: "15px", lineHeight: 1 }}>+</span>;
}
