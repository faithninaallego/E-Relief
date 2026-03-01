import React, { useEffect, useMemo, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "../styles.css";
import { ChevronLeft, Plus, Search, X, Trash2, Pencil, MoreVertical, ChevronRight, Truck } from "lucide-react";

import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
  query,
  orderBy,
  Timestamp,
  getDoc,
} from "firebase/firestore";
import { db } from "../firebase";

const to12h = (time24) => {
  if (!time24) return "—";
  const [hh, mm] = time24.split(":").map(Number);
  const ampm = hh >= 12 ? "PM" : "AM";
  const h12 = ((hh + 11) % 12) + 1;
  return `${h12}:${String(mm).padStart(2, "0")} ${ampm}`;
};

const formatDateShort = (ts) => {
  try {
    if (!ts) return "—";
    const d = ts?.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleDateString(undefined, {
      month: "short", day: "2-digit", year: "numeric",
    });
  } catch { return "—"; }
};

const tsToDateStr = (ts) => {
  try {
    if (!ts) return "";
    const d = ts?.toDate ? ts.toDate() : new Date(ts);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  } catch { return ""; }
};

const tsToTimeStr = (ts) => {
  try {
    if (!ts) return "";
    const d = ts?.toDate ? ts.toDate() : new Date(ts);
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  } catch { return ""; }
};

const combineToTimestamp = (dateStr, timeStr) => {
  if (!dateStr || !timeStr) return null;
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = timeStr.split(":").map(Number);
  return Timestamp.fromDate(new Date(y, m - 1, d, hh, mm, 0));
};

// ✅ Dropdown menu component
function ActionMenu({ onEdit, onSetNext, onScheduled, onOngoing, onCompleted, onDelete }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const action = (fn) => {
    setOpen(false);
    fn();
  };

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button
        className="modalGhost"
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{ padding: "6px 10px" }}
        title="Actions"
      >
        <MoreVertical size={16} />
      </button>

      {open && (
        <div style={{
          position: "absolute",
          right: 0,
          top: "110%",
          background: "#fff",
          border: "1px solid #e5e7eb",
          borderRadius: 10,
          boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
          zIndex: 100,
          minWidth: 170,
          overflow: "hidden",
        }}>
          <button type="button" onClick={() => action(onEdit)} style={menuItemStyle("#1a1a2e", false)}>
            <Pencil size={14} /> Edit
          </button>
          <div style={{ height: 1, background: "#f0f0f0", margin: "2px 0" }} />
          <button type="button" onClick={() => action(onSetNext)} style={menuItemStyle("#1a1a2e", false)}>
            <ChevronRight size={14} /> Set as Next
          </button>
          <div style={{ height: 1, background: "#f0f0f0", margin: "2px 0" }} />
          <div style={{ padding: "4px 12px", fontSize: 11, opacity: 0.5, fontWeight: 600, letterSpacing: 1 }}>
            SET STATUS
          </div>
          <button type="button" onClick={() => action(onScheduled)} style={menuItemStyle("#2563eb", false)}>
            Scheduled
          </button>
          <button type="button" onClick={() => action(onOngoing)} style={menuItemStyle("#d97706", false)}>
            Ongoing
          </button>
          <button type="button" onClick={() => action(onCompleted)} style={menuItemStyle("#16a34a", false)}>
            Completed
          </button>
          <div style={{ height: 1, background: "#f0f0f0", margin: "2px 0" }} />
          <button type="button" onClick={() => action(onDelete)} style={menuItemStyle("#dc2626", true)}>
            <Trash2 size={14} /> Delete
          </button>
        </div>
      )}
    </div>
  );
}

const menuItemStyle = (color, isDanger) => ({
  display: "flex",
  alignItems: "center",
  gap: 8,
  width: "100%",
  padding: "9px 16px",
  background: "none",
  border: "none",
  cursor: "pointer",
  fontSize: 13,
  color: isDanger ? "#dc2626" : color,
  textAlign: "left",
  transition: "background 0.15s",
  fontWeight: isDanger ? 600 : 400,
});

/* ── Shared dark navy modal header ── */
function ModalHeader({ title, subtitle, onClose }) {
  return (
    <div style={{
      background: "#1e293b",
      borderRadius: "12px 12px 0 0",
      padding: "18px 22px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 10,
          background: "rgba(255,255,255,0.12)",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "#f59e0b",
        }}>
          <Truck size={20} />
        </div>
        <div>
          <div style={{ color: "#fff", fontSize: 16, fontWeight: 700 }}>{title}</div>
          {subtitle && (
            <div style={{ color: "rgba(255,255,255,0.55)", fontSize: 13 }}>{subtitle}</div>
          )}
        </div>
      </div>
      <button
        type="button"
        onClick={onClose}
        style={{
          color: "rgba(255,255,255,0.6)",
          background: "rgba(255,255,255,0.10)",
          border: "none", borderRadius: 8,
          width: 32, height: 32,
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer",
        }}
      >
        <X size={16} />
      </button>
    </div>
  );
}

export default function AdminDistribution() {
  const navigate = useNavigate();

  const [qText, setQText] = useState("");
  const [statusTab, setStatusTab] = useState("all");

  const [openNew, setOpenNew] = useState(false);
  const closeNew = () => setOpenNew(false);

  const [openEdit, setOpenEdit] = useState(false);
  const [editingDist, setEditingDist] = useState(null);

  // NEW FORM
  const [title, setTitle] = useState("");
  const [distId, setDistId] = useState("");
  const [location, setLocation] = useState("Barangay Hall");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [total, setTotal] = useState(120);
  const [notes, setNotes] = useState("");

  // EDIT FORM
  const [editTitle, setEditTitle] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editTime, setEditTime] = useState("");
  const [editTotal, setEditTotal] = useState(120);
  const [editNotes, setEditNotes] = useState("");

  const [saving, setSaving] = useState(false);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nextId, setNextId] = useState("");

  useEffect(() => {
    const ref = doc(db, "app", "settings");
    const unsub = onSnapshot(ref, (snap) => {
      setNextId(snap.data()?.nextDistribution || "");
    }, (err) => console.error(err));
    return () => unsub();
  }, []);

  useEffect(() => {
    setLoading(true);
    const qy = query(collection(db, "distributions"), orderBy("date", "desc"));
    const unsub = onSnapshot(qy, (snap) => {
      setRows(snap.docs.map((d) => {
        const data = d.data() || {};
        return {
          docId: d.id,
          title: data.title || "Distribution",
          distId: data.distId || d.id,
          location: data.location || "—",
          status: String(data.status || "scheduled").toLowerCase(),
          dateTs: data.date || null,
          startTime: data.startTime || "—",
          endTime: data.endTime || "—",
          total: Number(data.total ?? 0) || 0,
          claimed: Number(data.claimed ?? 0) || 0,
          notes: data.notes || "",
        };
      }));
      setLoading(false);
    }, (err) => { console.error(err); setLoading(false); });
    return () => unsub();
  }, []);

  const nextDist = useMemo(() => {
    if (!nextId) return null;
    return rows.find((r) => r.docId === nextId || r.distId === nextId) || null;
  }, [rows, nextId]);

  const filtered = useMemo(() => {
    const q = qText.trim().toLowerCase();
    return rows
      .filter((r) => statusTab === "all" ? true : r.status === statusTab)
      .filter((r) => !q ? true : (
        (r.title || "").toLowerCase().includes(q) ||
        (r.distId || "").toLowerCase().includes(q) ||
        (r.location || "").toLowerCase().includes(q)
      ));
  }, [rows, qText, statusTab]);

  const openEditModal = (d) => {
    setEditingDist(d);
    setEditTitle(d.title);
    setEditLocation(d.location);
    setEditDate(tsToDateStr(d.dateTs));
    setEditTime(tsToTimeStr(d.dateTs));
    setEditTotal(d.total);
    setEditNotes(d.notes);
    setOpenEdit(true);
  };

  const closeEdit = () => { setOpenEdit(false); setEditingDist(null); };

  const submitEdit = async (e) => {
    e.preventDefault();
    if (!editTitle.trim()) return alert("Please enter title.");
    if (!editLocation.trim()) return alert("Please enter location.");
    if (!editDate) return alert("Please select date.");
    if (!editTime) return alert("Please select time.");
    if (Number(editTotal) < 1) return alert("Total must be at least 1.");

    const scheduleTs = combineToTimestamp(editDate, editTime);
    if (!scheduleTs) return alert("Invalid date/time.");

    try {
      setSaving(true);
      await setDoc(doc(db, "distributions", editingDist.docId), {
        title: editTitle.trim(),
        location: editLocation.trim(),
        date: scheduleTs,
        startTime: to12h(editTime),
        total: Number(editTotal),
        notes: editNotes.trim(),
        updatedAt: serverTimestamp(),
      }, { merge: true });
      closeEdit();
    } catch (err) {
      console.error(err);
      alert("Failed to update distribution.");
    } finally {
      setSaving(false);
    }
  };

  const submitNew = async (e) => {
    e.preventDefault();
    if (!title.trim()) return alert("Please enter title.");
    if (!distId.trim()) return alert("Please enter ID.");
    if (!location.trim()) return alert("Please enter location.");
    if (!date) return alert("Please select date.");
    if (!time) return alert("Please select time.");
    if (Number(total) < 1) return alert("Total must be at least 1.");

    const scheduleTs = combineToTimestamp(date, time);
    if (!scheduleTs) return alert("Invalid date/time.");
    const cleanId = distId.trim();

    try {
      setSaving(true);
      await setDoc(doc(db, "distributions", cleanId), {
        distId: cleanId,
        title: title.trim(),
        location: location.trim(),
        date: scheduleTs,
        startTime: to12h(time),
        endTime: "—",
        total: Number(total),
        claimed: 0,
        notes: notes.trim(),
        status: "scheduled",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }, { merge: true });

      await setDoc(doc(db, "app", "settings"),
        { nextDistribution: cleanId, updatedAt: serverTimestamp() },
        { merge: true }
      );

      closeNew();
      setTitle(""); setDistId(""); setLocation("Barangay Hall");
      setDate(""); setTime(""); setTotal(120); setNotes("");
    } catch (err) {
      console.error(err);
      alert("Failed to create distribution.");
    } finally {
      setSaving(false);
    }
  };

  const setAsNext = async (distDocId) => {
    try {
      await setDoc(doc(db, "app", "settings"),
        { nextDistribution: distDocId, updatedAt: serverTimestamp() },
        { merge: true }
      );
    } catch (err) { console.error(err); alert("Failed."); }
  };

  const updateStatus = async (distDocId, nextStatus) => {
    try {
      await setDoc(doc(db, "distributions", distDocId),
        { status: nextStatus, updatedAt: serverTimestamp() },
        { merge: true }
      );
      const settingsSnap = await getDoc(doc(db, "app", "settings"));
      const currentNext = settingsSnap.data()?.nextDistribution || "";
      if (nextStatus === "completed" && currentNext === distDocId) {
        await setDoc(doc(db, "app", "settings"), { nextDistribution: "" }, { merge: true });
      }
    } catch (err) { console.error(err); alert("Failed."); }
  };

  const removeDist = async (distDocId) => {
    if (!window.confirm(`Delete distribution ${distDocId}?`)) return;
    try {
      await deleteDoc(doc(db, "distributions", distDocId));
      const settingsSnap = await getDoc(doc(db, "app", "settings"));
      if (settingsSnap.data()?.nextDistribution === distDocId) {
        await setDoc(doc(db, "app", "settings"), { nextDistribution: "" }, { merge: true });
      }
    } catch (err) { console.error(err); alert("Failed."); }
  };

  return (
    <div className="admPageWrap">
      {/* TOP ROW */}
      <div className="admDistTopRow">
        <button className="admBackBtn2" type="button" onClick={() => navigate("/admin/dashboard")}>
          <ChevronLeft size={16} /> Back
        </button>
        <div className="admDistCenterText">Schedule distributions and track claims in real time.</div>
        <div className="admDistRightTools">
          <div className="admSearchBar2">
            <Search size={16} />
            <input value={qText} onChange={(e) => setQText(e.target.value)} placeholder="Search title, ID, location..." />
          </div>
          <button className="admNewBtn" type="button" onClick={() => setOpenNew(true)}>
            <Plus size={18} /> New Distribution
          </button>
        </div>
      </div>

      {/* NEXT DISTRIBUTION CARD */}
      {nextDist ? (
        <div className="admNextCard2">
          <div className="admNextLeft">
            <div className="admNextLabel">Next Distribution</div>
            <div className="admNextName2">{nextDist.title}</div>
          </div>
          <div className="admNextMeta2">
            <div className="admNextMetaRow"><span>When:</span> <b>{formatDateShort(nextDist.dateTs)} — {nextDist.startTime}</b></div>
            <div className="admNextMetaRow"><span>Where:</span> <b>{nextDist.location}</b></div>
            <div className="admNextMetaRow"><span>Status:</span> <b>{nextDist.status}</b></div>
          </div>
          <button className="admOpenBtn2" type="button" onClick={() => openEditModal(nextDist)}>
            Edit <Pencil size={16} />
          </button>
        </div>
      ) : (
        <div className="admNextCard2">
          <div className="admNextLeft">
            <div className="admNextLabel">Next Distribution</div>
            <div className="admNextName2">No distribution scheduled</div>
          </div>
          <div className="admNextMeta2">
            <div className="admNextMetaRow"><span>Create a schedule to display it here.</span></div>
          </div>
          <button className="admOpenBtn2" type="button" onClick={() => setOpenNew(true)}>
            Create <Plus size={16} />
          </button>
        </div>
      )}

      {/* TABS */}
      <div className="admTabs2">
        {["all", "scheduled", "ongoing", "completed"].map((t) => (
          <button key={t} className={`admTab2 ${statusTab === t ? "active" : ""}`} type="button" onClick={() => setStatusTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {/* LIST PANEL */}
      <div className="admPanel2">
        {loading ? (
          <div className="admEmpty2"><div className="admEmptyTitle2">Loading...</div></div>
        ) : filtered.length === 0 ? (
          <div className="admEmpty2">
            <div className="admEmptyTitle2">No distributions</div>
            <div className="admEmptySub2">Try a different keyword or filter.</div>
          </div>
        ) : (
          <div className="admDistList2">
            {filtered.map((d) => {
              const isNext = d.docId === nextId || d.distId === nextId;
              return (
                <div key={d.docId} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <button className="admDistItem2" type="button" style={{ flex: 1 }} onClick={() => openEditModal(d)}>
                    <div className="admDistItemMain">
                      <div className="admDistItemTitle">
                        {d.title}
                        {isNext && <span style={{ marginLeft: 8 }} className="admPill ok">NEXT</span>}
                      </div>
                      <div className="admDistItemMeta">
                        <b>{d.distId}</b>
                        <span className="dot">•</span>
                        <span>{formatDateShort(d.dateTs)}, {d.startTime}</span>
                        <span className="dot">•</span>
                        <span>{d.location}</span>
                      </div>
                    </div>
                    <div className="admDistItemRight">
                      <span className={`admBadge2 ${d.status}`}>{d.status}</span>
                      <div className="admClaim2">{d.claimed}/{d.total} claimed</div>
                    </div>
                  </button>

                  <ActionMenu
                    onEdit={() => openEditModal(d)}
                    onSetNext={() => setAsNext(d.docId)}
                    onScheduled={() => updateStatus(d.docId, "scheduled")}
                    onOngoing={() => updateStatus(d.docId, "ongoing")}
                    onCompleted={() => updateStatus(d.docId, "completed")}
                    onDelete={() => removeDist(d.docId)}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* NEW MODAL */}
      {openNew && (
        <>
          <div className="modalBackdrop" onClick={closeNew} />
          <div className="modalWrap" role="dialog" aria-modal="true">
            <div className="modalCard" style={{ padding: 0, overflow: "hidden" }}>
              <ModalHeader
                title="New Distribution"
                subtitle="Schedule a new relief distribution event."
                onClose={closeNew}
              />
              <form className="modalBody" onSubmit={submitNew}>
                <div className="modalGrid">
                  <label className="mField">
                    <span className="mLabel">Title *</span>
                    <input className="mInput" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Rice & Canned Goods" />
                  </label>
                  <label className="mField">
                    <span className="mLabel">Distribution ID *</span>
                    <input className="mInput" value={distId} onChange={(e) => setDistId(e.target.value)} placeholder="e.g., DIST-2026-002" />
                  </label>
                  <label className="mField">
                    <span className="mLabel">Location *</span>
                    <input className="mInput" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g., Barangay Hall" />
                  </label>
                  <div className="mRow2">
                    <label className="mField">
                      <span className="mLabel">Date *</span>
                      <input type="date" className="mInput" value={date} onChange={(e) => setDate(e.target.value)} />
                    </label>
                    <label className="mField">
                      <span className="mLabel">Time *</span>
                      <input type="time" className="mInput" value={time} onChange={(e) => setTime(e.target.value)} />
                    </label>
                  </div>
                  <label className="mField">
                    <span className="mLabel">Total Beneficiaries *</span>
                    <input type="number" min="1" className="mInput" value={total} onChange={(e) => setTotal(e.target.value)} />
                  </label>
                  <label className="mField mFull">
                    <span className="mLabel">Notes (optional)</span>
                    <textarea className="mTextarea" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any notes for staff..." />
                  </label>
                </div>
                <div className="modalFoot">
                  <button type="button" className="modalGhost" onClick={closeNew} disabled={saving}>Cancel</button>
                  <button type="submit" className="modalPrimary" disabled={saving}>{saving ? "Saving..." : "Create Distribution"}</button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}

      {/* EDIT MODAL */}
      {openEdit && editingDist && (
        <>
          <div className="modalBackdrop" onClick={closeEdit} />
          <div className="modalWrap" role="dialog" aria-modal="true">
            <div className="modalCard" style={{ padding: 0, overflow: "hidden" }}>
              <ModalHeader
                title="Edit Distribution"
                subtitle={editingDist.distId}
                onClose={closeEdit}
              />
              <form className="modalBody" onSubmit={submitEdit}>
                <div className="modalGrid">
                  <label className="mField">
                    <span className="mLabel">Title *</span>
                    <input className="mInput" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
                  </label>
                  <label className="mField">
                    <span className="mLabel">Location *</span>
                    <input className="mInput" value={editLocation} onChange={(e) => setEditLocation(e.target.value)} />
                  </label>
                  <div className="mRow2">
                    <label className="mField">
                      <span className="mLabel">Date *</span>
                      <input type="date" className="mInput" value={editDate} onChange={(e) => setEditDate(e.target.value)} />
                    </label>
                    <label className="mField">
                      <span className="mLabel">Time *</span>
                      <input type="time" className="mInput" value={editTime} onChange={(e) => setEditTime(e.target.value)} />
                    </label>
                  </div>
                  <label className="mField">
                    <span className="mLabel">Total Beneficiaries *</span>
                    <input type="number" min="1" className="mInput" value={editTotal} onChange={(e) => setEditTotal(e.target.value)} />
                  </label>
                  <label className="mField mFull">
                    <span className="mLabel">Notes (optional)</span>
                    <textarea className="mTextarea" value={editNotes} onChange={(e) => setEditNotes(e.target.value)} placeholder="Any notes for staff..." />
                  </label>
                </div>
                <div className="modalFoot">
                  <button type="button" className="modalGhost" onClick={closeEdit} disabled={saving}>Cancel</button>
                  <button type="submit" className="modalPrimary" disabled={saving}>{saving ? "Saving..." : "Save Changes"}</button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}
    </div>
  );
}