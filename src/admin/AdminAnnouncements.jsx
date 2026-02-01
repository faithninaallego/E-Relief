import React, { useMemo, useState, useEffect } from "react";
import "../styles.css";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";

export default function AdminAnnouncements() {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem("announcements_v2");
    if (saved) return JSON.parse(saved);

    return [
      {
        id: "ANN-001",
        title: "Distribution Schedule Update",
        date: "Jan 27, 2026",
        body: "Rice & Canned Goods distribution will start at 9:00 AM. Please bring your digital ID / QR code.",
        tag: "Update", // Update | Important | Event
      },
      {
        id: "ANN-002",
        title: "Reminder: Claiming Guidelines",
        date: "Jan 25, 2026",
        body: "Only registered residents can claim. Representatives must bring authorization and valid ID.",
        tag: "Important",
      },
      {
        id: "ANN-003",
        title: "Barangay Assembly Notice",
        date: "Jan 22, 2026",
        body: "Assembly will be held at Covered Court at 3:00 PM. Attendance is encouraged.",
        tag: "Event",
      },
    ];
  });

  const [q, setQ] = useState("");
  const [tagFilter, setTagFilter] = useState("All tags");
  const [openNew, setOpenNew] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    localStorage.setItem("announcements_v2", JSON.stringify(items));
  }, [items]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();

    return items
      .filter((a) => (tagFilter === "All tags" ? true : a.tag === tagFilter))
      .filter((a) => {
        if (!query) return true;
        return (
          a.title.toLowerCase().includes(query) ||
          a.id.toLowerCase().includes(query) ||
          a.body.toLowerCase().includes(query)
        );
      });
  }, [items, q, tagFilter]);

  const createItem = ({ title, body, tag }) => {
    const newItem = {
      id: `ANN-${String(items.length + 1).padStart(3, "0")}`,
      title,
      body,
      tag,
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      }),
    };
    setItems((prev) => [newItem, ...prev]);
    setOpenNew(false);
  };

  const updateItem = ({ id, title, body, tag }) => {
    setItems((prev) => prev.map((a) => (a.id === id ? { ...a, title, body, tag } : a)));
    setEditing(null);
  };

  const deleteItem = (id) => {
    setItems((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <div className="ann2Wrap">
      {/* top row: left hint + tools */}
      <div className="ann2Top">
        <div className="ann2Hint">
          Post updates for residents (distribution, reminders, events).
        </div>

        <div className="ann2Tools">
          <div className="ann2Search">
            <Search size={16} />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title, ID, messages..."
            />
          </div>

          <select
            className="ann2Select"
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
          >
            <option>All tags</option>
            <option>Update</option>
            <option>Important</option>
            <option>Event</option>
          </select>

          <button className="ann2BtnPrimary" type="button" onClick={() => setOpenNew(true)}>
            <Plus size={18} /> New Announcement
          </button>
        </div>
      </div>

      {/* big panel */}
      <div className="ann2Panel">
        {filtered.length === 0 ? (
          <div className="ann2Empty">
            <div className="ann2EmptyTitle">No announcements</div>
            <div className="ann2EmptySub">Try another search or tag.</div>
          </div>
        ) : (
          <div className="ann2List">
            {filtered.map((a) => (
              <div key={a.id} className="ann2Row">
                <div className="ann2Bar" />

                <div className="ann2Main">
                  <div className="ann2RowHead">
                    <div className="ann2Title">{a.title}</div>
                    <span className={`ann2Tag ${a.tag.toLowerCase()}`}>{a.tag}</span>
                  </div>

                  <div className="ann2Meta">
                    <span>{a.id}</span>
                    <span className="ann2Dot">•</span>
                    <span>{a.date}</span>
                  </div>

                  <div className="ann2Body">{a.body}</div>
                </div>

                <div className="ann2Actions">
                  <button
                    className="ann2IconBtn"
                    type="button"
                    title="Edit"
                    onClick={() => setEditing(a)}
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    className="ann2IconBtn danger"
                    type="button"
                    title="Delete"
                    onClick={() => deleteItem(a.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* new */}
      {openNew && (
        <Ann2Modal
          title="New Announcement"
          submitLabel="Publish"
          onClose={() => setOpenNew(false)}
          onSubmit={createItem}
        />
      )}

      {/* edit */}
      {editing && (
        <Ann2Modal
          title="Edit Announcement"
          submitLabel="Save"
          defaultTitle={editing.title}
          defaultBody={editing.body}
          defaultTag={editing.tag}
          onClose={() => setEditing(null)}
          onSubmit={(payload) => updateItem({ id: editing.id, ...payload })}
        />
      )}
    </div>
  );
}

function Ann2Modal({
  title,
  submitLabel,
  defaultTitle = "",
  defaultBody = "",
  defaultTag = "Update",
  onClose,
  onSubmit,
}) {
  const [t, setT] = useState(defaultTitle);
  const [b, setB] = useState(defaultBody);
  const [tag, setTag] = useState(defaultTag);

  const submit = (e) => {
    e.preventDefault();
    if (!t.trim() || !b.trim()) return;
    onSubmit({ title: t.trim(), body: b.trim(), tag });
  };

  return (
    <div className="admModalOverlay" onClick={onClose}>
      <div className="admModal" onClick={(e) => e.stopPropagation()}>
        <div className="admModalHead">
          <div>
            <div className="admModalTitle">{title}</div>
            <div className="admModalSub">Write an update for residents.</div>
          </div>
          <button className="admModalClose" type="button" onClick={onClose}>
            ✕
          </button>
        </div>

        <form className="admModalBody" onSubmit={submit}>
          <div className="ann2Form">
            <label className="ann2Field">
              <span>Title</span>
              <input value={t} onChange={(e) => setT(e.target.value)} placeholder="Title..." />
            </label>

            <label className="ann2Field">
              <span>Tag</span>
              <select value={tag} onChange={(e) => setTag(e.target.value)}>
                <option>Update</option>
                <option>Important</option>
                <option>Event</option>
              </select>
            </label>

            <label className="ann2Field full">
              <span>Message</span>
              <textarea
                rows={5}
                value={b}
                onChange={(e) => setB(e.target.value)}
                placeholder="Write the announcement..."
              />
            </label>
          </div>

          <div className="admModalActions">
            <button className="admBtnReject" type="button" onClick={onClose}>
              Cancel
            </button>
            <button className="admBtnApprove" type="submit">
              {submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
