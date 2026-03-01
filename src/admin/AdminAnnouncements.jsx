import React, { useMemo, useState, useEffect } from "react";
import "../styles.css";
import { Plus, Search, Pencil, Trash2, Megaphone, Tag, Calendar, Hash } from "lucide-react";
import {
  collection, doc, setDoc, deleteDoc,
  onSnapshot, serverTimestamp, query, orderBy
} from "firebase/firestore";
import { db } from "../firebase";

const TAG_META = {
  Update:    { bg: "rgba(15,23,42,.08)",    border: "rgba(15,23,42,.14)",    color: "#0f172a",  bar: "#64748b" },
  Important: { bg: "rgba(239,68,68,.10)",   border: "rgba(239,68,68,.20)",   color: "#b91c1c",  bar: "#ef4444" },
  Event:     { bg: "rgba(16,185,129,.10)",  border: "rgba(16,185,129,.20)",  color: "#166534",  bar: "#10b981" },
};

const getTagMeta = (tag) => TAG_META[tag] || TAG_META.Update;

const formatDate = (ts) => {
  try {
    if (!ts) return "—";
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
  } catch { return "—"; }
};

export default function AdminAnnouncements() {
  const [items, setItems]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [q, setQ]                 = useState("");
  const [tagFilter, setTagFilter] = useState("All tags");
  const [openNew, setOpenNew]     = useState(false);
  const [editing, setEditing]     = useState(null);
  const [saving, setSaving]       = useState(false);
  const [deleting, setDeleting]   = useState(null);

  /* ── Live Firestore ─────────────────────────────── */
  useEffect(() => {
    const qy = query(collection(db, "announcements"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(qy, (snap) => {
      setItems(snap.docs.map((d) => ({
        docId: d.id,
        id:    d.data().annId || d.id,
        title: d.data().title || "",
        body:  d.data().desc  || "",
        tag:   d.data().tag   || "Update",
        date:  formatDate(d.data().createdAt),
      })));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const filtered = useMemo(() => {
    const lq = q.trim().toLowerCase();
    return items
      .filter((a) => tagFilter === "All tags" ? true : a.tag === tagFilter)
      .filter((a) => !lq || a.title.toLowerCase().includes(lq) ||
        a.id.toLowerCase().includes(lq) || a.body.toLowerCase().includes(lq));
  }, [items, q, tagFilter]);

  /* ── CRUD ───────────────────────────────────────── */
  const createItem = async ({ title, body, tag }) => {
    setSaving(true);
    try {
      const annId = `ANN-${String(Date.now()).slice(-6)}`;
      await setDoc(doc(db, "announcements", annId), {
        annId, title, desc: body, tag, createdAt: serverTimestamp(),
      });
      setOpenNew(false);
    } catch (err) {
      alert("Failed to create announcement."); console.error(err);
    } finally { setSaving(false); }
  };

  const updateItem = async ({ docId, title, body, tag }) => {
    setSaving(true);
    try {
      await setDoc(doc(db, "announcements", docId),
        { title, desc: body, tag, updatedAt: serverTimestamp() }, { merge: true });
      setEditing(null);
    } catch (err) {
      alert("Failed to update announcement."); console.error(err);
    } finally { setSaving(false); }
  };

  const deleteItem = async (docId) => {
    if (!window.confirm("Delete this announcement?")) return;
    setDeleting(docId);
    try {
      await deleteDoc(doc(db, "announcements", docId));
    } catch (err) {
      alert("Failed to delete."); console.error(err);
    } finally { setDeleting(null); }
  };

  /* ── tag counts for filter pills ───────────────── */
  const tagCounts = useMemo(() => {
    const map = { "All tags": items.length, Update: 0, Important: 0, Event: 0 };
    items.forEach((a) => { if (map[a.tag] !== undefined) map[a.tag]++; });
    return map;
  }, [items]);

  return (
    <div className="ann2Wrap">

      {/* ── Top bar ─────────────────────────────── */}
      <div className="ann2Top">
        <div className="ann2Hint">
          Post updates for residents (distribution, reminders, events).
        </div>

        <div className="ann2Tools">
          {/* Search */}
          <div className="ann2Search">
            <Search size={15} style={{ opacity: .5, flexShrink: 0 }} />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title, ID, messages..."
            />
            {q && (
              <button
                onClick={() => setQ("")}
                style={{ border: "none", background: "none", cursor: "pointer",
                  color: "rgba(15,23,42,.40)", display: "flex", padding: 0, flexShrink: 0 }}
              >
                ✕
              </button>
            )}
          </div>

          {/* Tag filter */}
          <select
            className="ann2Select"
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
          >
            {["All tags", "Update", "Important", "Event"].map((t) => (
              <option key={t} value={t}>
                {t}{tagCounts[t] > 0 ? ` (${tagCounts[t]})` : ""}
              </option>
            ))}
          </select>

          {/* New button — navy blue */}
          <button
            className="ann2BtnPrimary"
            type="button"
            onClick={() => setOpenNew(true)}
            style={{ backgroundColor: "#1e293b", borderColor: "#1e293b" }}
          >
            <Plus size={16} /> New Announcement
          </button>
        </div>
      </div>

      {/* ── Filter tag chips ────────────────────── */}
      <div className="annTagChips">
        {["All tags", "Update", "Important", "Event"].map((t) => {
          const active = tagFilter === t;
          const meta   = t === "All tags" ? null : getTagMeta(t);
          return (
            <button
              key={t}
              className={`annTagChip ${active ? "active" : ""}`}
              style={active && meta ? {
                background: meta.bg,
                borderColor: meta.border,
                color: meta.color,
              } : {}}
              onClick={() => setTagFilter(t)}
            >
              {t !== "All tags" && (
                <span className="annTagChipDot" style={meta ? { background: meta.bar } : {}} />
              )}
              {t}
              <span className="annTagChipCount">{tagCounts[t] ?? 0}</span>
            </button>
          );
        })}
      </div>

      {/* ── Panel ───────────────────────────────── */}
      <div className="ann2Panel">
        {loading ? (

          /* Loading skeleton */
          <div className="annSkeletonWrap">
            {[1, 2, 3].map((i) => (
              <div key={i} className="annSkeleton" style={{ animationDelay: `${i * 80}ms` }} />
            ))}
          </div>

        ) : filtered.length === 0 ? (

          /* Empty state */
          <div className="ann2Empty">
            <div className="annEmptyIcon">
              <Megaphone size={32} strokeWidth={1.5} />
            </div>
            <div className="ann2EmptyTitle">
              {q || tagFilter !== "All tags" ? "No results found" : "No announcements yet"}
            </div>
            <div className="ann2EmptySub">
              {q || tagFilter !== "All tags"
                ? "Try a different search term or tag filter."
                : "Post your first update so residents stay informed."}
            </div>
            {/* Removed duplicate Create Announcement button */}
          </div>

        ) : (

          /* Announcement cards */
          <div className="ann2List">
            {filtered.map((a, i) => {
              const meta = getTagMeta(a.tag);
              return (
                <div
                  key={a.docId}
                  className="annCard"
                  style={{ animationDelay: `${i * 55}ms`, borderLeftColor: meta.bar }}
                >
                  {/* Card body */}
                  <div className="annCardBody">
                    <div className="annCardTop">
                      <div className="annCardTitleRow">
                        <span className="annCardTitle">{a.title}</span>
                        <span
                          className="annCardTag"
                          style={{ background: meta.bg, borderColor: meta.border, color: meta.color }}
                        >
                          <Tag size={9} style={{ marginRight: 3 }} />
                          {a.tag}
                        </span>
                      </div>
                      <div className="annCardMeta">
                        <span className="annCardMetaItem">
                          <Hash size={10} />{a.id}
                        </span>
                        <span className="annCardMetaDot">•</span>
                        <span className="annCardMetaItem">
                          <Calendar size={10} />{a.date}
                        </span>
                      </div>
                    </div>

                    <p className="annCardDesc">{a.body}</p>
                  </div>

                  {/* Actions */}
                  <div className="annCardActions">
                    <button
                      className="annActionEdit"
                      type="button"
                      title="Edit"
                      onClick={() => setEditing(a)}
                    >
                      <Pencil size={14} /> Edit
                    </button>
                    <button
                      className="annActionDelete"
                      type="button"
                      title="Delete"
                      disabled={deleting === a.docId}
                      onClick={() => deleteItem(a.docId)}
                    >
                      <Trash2 size={14} />
                      {deleting === a.docId ? "..." : ""}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Count footer ────────────────────────── */}
      {!loading && filtered.length > 0 && (
        <div className="annFooterCount">
          Showing <b>{filtered.length}</b> of <b>{items.length}</b> announcements
        </div>
      )}

      {/* ── Modals ──────────────────────────────── */}
      {openNew && (
        <AnnModal
          title="New Announcement"
          submitLabel={saving ? "Publishing..." : "Publish"}
          onClose={() => setOpenNew(false)}
          onSubmit={createItem}
        />
      )}
      {editing && (
        <AnnModal
          title="Edit Announcement"
          submitLabel={saving ? "Saving..." : "Save Changes"}
          defaultTitle={editing.title}
          defaultBody={editing.body}
          defaultTag={editing.tag}
          onClose={() => setEditing(null)}
          onSubmit={(payload) => updateItem({ docId: editing.docId, ...payload })}
        />
      )}
    </div>
  );
}

/* ── Modal ──────────────────────────────────────────── */
function AnnModal({
  title,
  submitLabel,
  defaultTitle = "",
  defaultBody = "",
  defaultTag = "Update",
  onClose,
  onSubmit,
}) {
  const [t, setT]     = useState(defaultTitle);
  const [b, setB]     = useState(defaultBody);
  const [tag, setTag] = useState(defaultTag);

  const submit = (e) => {
    e.preventDefault();
    if (!t.trim() || !b.trim()) return;
    onSubmit({ title: t.trim(), body: b.trim(), tag });
  };

  const meta = getTagMeta(tag);

  return (
    <div className="admModalOverlay" onClick={onClose}>
      <div className="annModal" onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className="annModalHead">
          <div className="annModalHeadLeft">
            <div className="annModalIcon">
              <Megaphone size={18} />
            </div>
            <div>
              <div className="annModalTitle">{title}</div>
              <div className="annModalSub">Write an update for residents.</div>
            </div>
          </div>
          <button className="annModalClose" type="button" onClick={onClose}>✕</button>
        </div>

        {/* Form */}
        <form onSubmit={submit}>
          <div className="annModalBody">

            {/* Title + Tag row */}
            <div className="annFormRow2">
              <div className="annFormField">
                <label className="annFormLabel">Title <span style={{ color: "#ef4444" }}>*</span></label>
                <input
                  className="annFormInput"
                  value={t}
                  onChange={(e) => setT(e.target.value)}
                  placeholder="e.g. Relief Distribution Schedule"
                  required
                />
              </div>
              <div className="annFormField" style={{ flex: "0 0 160px" }}>
                <label className="annFormLabel">Tag</label>
                <select
                  className="annFormSelect"
                  value={tag}
                  onChange={(e) => setTag(e.target.value)}
                  style={{ borderColor: meta.border, color: meta.color }}
                >
                  <option value="Update">Update</option>
                  <option value="Important">Important</option>
                  <option value="Event">Event</option>
                </select>
              </div>
            </div>

            {/* Tag preview */}
            <div className="annTagPreview">
              <span
                className="annCardTag"
                style={{ background: meta.bg, borderColor: meta.border, color: meta.color }}
              >
                <Tag size={9} style={{ marginRight: 3 }} />{tag}
              </span>
              <span className="annTagPreviewHint">This tag will be shown to residents</span>
            </div>

            {/* Message */}
            <div className="annFormField" style={{ marginTop: 14 }}>
              <label className="annFormLabel">Message <span style={{ color: "#ef4444" }}>*</span></label>
              <textarea
                className="annFormTextarea"
                rows={5}
                value={b}
                onChange={(e) => setB(e.target.value)}
                placeholder="Write the announcement body..."
                required
              />
              <div className="annCharCount">{b.length} characters</div>
            </div>
          </div>

          {/* Footer */}
          <div className="annModalFoot">
            <button className="annModalCancel" type="button" onClick={onClose}>Cancel</button>
            <button
              className="annModalSubmit"
              type="submit"
              disabled={!t.trim() || !b.trim()}
            >
              {submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}