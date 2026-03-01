import React, { useMemo, useState, useEffect } from "react";
import "../styles.css";
import { Search, CheckCircle2, XCircle } from "lucide-react";

import {
  collection,
  doc,
  onSnapshot,
  updateDoc,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";
import { db, auth } from "../firebase";

// Firestore Timestamp -> readable date
const formatDate = (ts) => {
  try {
    if (!ts) return "—";
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleDateString(undefined, {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  } catch {
    return "—";
  }
};

export default function AdminResidents() {
  const [rows, setRows] = useState([]);
  const [tab, setTab] = useState("pending"); // pending | approved | rejected
  const [qText, setQText] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // ✅ Load residents from Firestore (real-time)
  useEffect(() => {
    setLoading(true);

    // If some docs don't have createdAt yet, it can error.
    // Make sure all residents have createdAt during registration.
    const qy = query(collection(db, "residents"), orderBy("createdAt", "desc"));

    const unsub = onSnapshot(
      qy,
      (snap) => {
        const list = snap.docs.map((d) => {
          const data = d.data() || {};
          const prof = data.profile || {};

          const fullName =
            `${prof.firstName || ""} ${prof.middleName || ""} ${prof.lastName || ""}`
              .replace(/\s+/g, " ")
              .trim() || "Resident";

          return {
            id: d.id, // document id
            reference: data.reference || d.id, // display reference
            status: String(data.status || "pending").toLowerCase(),
            submittedAt: data.createdAt || null,

            name: fullName,
            purok: prof.purok || "—",
            contact: prof.contact || "—",

            raw: data,
          };
        });

        setRows(list);
        setLoading(false);
      },
      (err) => {
        console.error("Residents snapshot error:", err);
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  const counts = useMemo(() => {
    const c = { pending: 0, approved: 0, rejected: 0 };
    rows.forEach((r) => {
      const s = r.status || "pending";
      if (c[s] !== undefined) c[s] += 1;
    });
    return c;
  }, [rows]);

  const filtered = useMemo(() => {
    const queryText = qText.trim().toLowerCase();

    return rows
      .filter((r) => r.status === tab)
      .filter((r) => {
        if (!queryText) return true;
        return (
          (r.name || "").toLowerCase().includes(queryText) ||
          (r.reference || "").toLowerCase().includes(queryText) ||
          (r.purok || "").toLowerCase().includes(queryText)
        );
      });
  }, [rows, tab, qText]);

  // ✅ selected record always stays synced with Firestore updates
  const selected = useMemo(() => {
    if (!selectedId) return null;
    return rows.find((r) => r.id === selectedId) || null;
  }, [rows, selectedId]);

  // ✅ Update resident status
  const setStatus = async (docId, nextStatus) => {
    if (!docId) return;

    try {
      setSaving(true);

      const uid = auth.currentUser?.uid || null;
      const email = auth.currentUser?.email || null;

      await updateDoc(doc(db, "residents", docId), {
        status: nextStatus, // "approved" | "rejected"
        reviewedAt: serverTimestamp(),
        reviewedByUid: uid,
        reviewedByEmail: email,
      });

      setSelectedId(null);
    } catch (e) {
      console.error(e);
      alert("Failed to update resident status. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admPageWrap">
      {/* Header */}
      <div className="admPageTop">
        <div className="admPageTitleBlock">
          <div className="admPageSub">
            Review registrations and approve eligible residents.
          </div>
        </div>

        <div className="admSearchBar">
          <Search size={16} />
          <input
            value={qText}
            onChange={(e) => setQText(e.target.value)}
            placeholder="Search name, reference, purok..."
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="admTabs">
        <button
          className={`admTab ${tab === "pending" ? "active" : ""}`}
          type="button"
          onClick={() => setTab("pending")}
        >
          Pending <span className="admCount">{counts.pending}</span>
        </button>

        <button
          className={`admTab ${tab === "approved" ? "active" : ""}`}
          type="button"
          onClick={() => setTab("approved")}
        >
          Approved <span className="admCount">{counts.approved}</span>
        </button>

        <button
          className={`admTab ${tab === "rejected" ? "active" : ""}`}
          type="button"
          onClick={() => setTab("rejected")}
        >
          Rejected <span className="admCount">{counts.rejected}</span>
        </button>
      </div>

      {/* List */}
      <div className="admListPanel">
        {loading ? (
          <div className="admEmpty">
            <div className="admEmptyTitle">Loading residents...</div>
            <div className="admEmptySub">Please wait.</div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="admEmpty">
            <div className="admEmptyTitle">No results</div>
            <div className="admEmptySub">
              Try a different keyword or switch tabs.
            </div>
          </div>
        ) : (
          <div className="admRows">
            {filtered.map((r) => (
              <button
                key={r.id}
                className="admRow"
                type="button"
                onClick={() => setSelectedId(r.id)}
              >
                <div className="admRowMain">
                  <div className="admRowName">{r.name}</div>
                  <div className="admRowMeta">
                    <span className="admRef">{r.reference}</span>
                    <span className="admDot">•</span>
                    <span>{r.purok}</span>
                    <span className="admDot">•</span>
                    <span>Submitted {formatDate(r.submittedAt)}</span>
                  </div>
                </div>

                <div className={`admStatus ${r.status}`}>
                  {r.status === "pending"
                    ? "Pending"
                    : r.status === "approved"
                    ? "Approved"
                    : "Rejected"}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Details Modal */}
      {selected && (
        <div
          className="admModalOverlay"
          role="button"
          tabIndex={0}
          onClick={() => setSelectedId(null)}
        >
          <div
            className="admModal"
            role="dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admModalHead">
              <div>
                <div className="admModalTitle">{selected.name}</div>
                <div className="admModalSub">{selected.reference}</div>
              </div>

              <button
                className="admModalClose"
                type="button"
                onClick={() => setSelectedId(null)}
              >
                ✕
              </button>
            </div>

            <div className="admModalBody">
              <div className="admInfoGrid">
                <div className="admInfo">
                  <div className="admInfoLabel">Purok</div>
                  <div className="admInfoVal">{selected.purok}</div>
                </div>

                <div className="admInfo">
                  <div className="admInfoLabel">Contact</div>
                  <div className="admInfoVal">{selected.contact}</div>
                </div>

                <div className="admInfo">
                  <div className="admInfoLabel">Submitted</div>
                  <div className="admInfoVal">
                    {formatDate(selected.submittedAt)}
                  </div>
                </div>

                <div className="admInfo">
                  <div className="admInfoLabel">Status</div>
                  <div className="admInfoVal">
                    <span className={`admStatus ${selected.status}`}>
                      {selected.status}
                    </span>
                  </div>
                </div>
              </div>

              {selected.status === "pending" ? (
                <div className="admModalActions">
                  <button
                    className="admBtnReject"
                    type="button"
                    disabled={saving}
                    onClick={() => setStatus(selected.id, "rejected")}
                  >
                    <XCircle size={18} /> {saving ? "Saving..." : "Reject"}
                  </button>

                  <button
                    className="admBtnApprove"
                    type="button"
                    disabled={saving}
                    onClick={() => setStatus(selected.id, "approved")}
                  >
                    <CheckCircle2 size={18} /> {saving ? "Saving..." : "Approve"}
                  </button>
                </div>
              ) : (
                <div className="admNote">
                  This record is already <b>{selected.status}</b>.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}