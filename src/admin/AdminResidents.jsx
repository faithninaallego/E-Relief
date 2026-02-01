import React, { useMemo, useState, useEffect } from "react";
import "../styles.css";
import { Search, CheckCircle2, XCircle } from "lucide-react";

export default function AdminResidents() {
  // Initialize rows from localStorage (or fallback dummy data)
  const [rows, setRows] = useState(() => {
    const saved = localStorage.getItem("residents");
    if (saved) return JSON.parse(saved);

    return [
      {
        id: "ERF-2026-00742",
        name: "Juan dela Cruz",
        purok: "Purok 2",
        contact: "0912-345-6789",
        submitted: "Jan 18, 2026",
        status: "pending",
      },
      {
        id: "ERF-2026-00743",
        name: "Maria Santos",
        purok: "Purok 1",
        contact: "0999-111-2222",
        submitted: "Jan 18, 2026",
        status: "pending",
      },
      {
        id: "ERF-2026-00744",
        name: "Pedro Reyes",
        purok: "Purok 3",
        contact: "0908-888-0000",
        submitted: "Jan 17, 2026",
        status: "approved",
      },
      {
        id: "ERF-2026-00745",
        name: "Ana Flores",
        purok: "Purok 4",
        contact: "0933-222-1111",
        submitted: "Jan 16, 2026",
        status: "rejected",
      },
    ];
  });

  const [tab, setTab] = useState("pending"); // pending | approved | rejected
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState(null);

  // Save to localStorage whenever rows changes
  useEffect(() => {
    localStorage.setItem("residents", JSON.stringify(rows));
  }, [rows]);

  const counts = useMemo(() => {
    const c = { pending: 0, approved: 0, rejected: 0 };
    rows.forEach((r) => (c[r.status] += 1));
    return c;
  }, [rows]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return rows
      .filter((r) => r.status === tab)
      .filter((r) => {
        if (!query) return true;
        return (
          r.name.toLowerCase().includes(query) ||
          r.id.toLowerCase().includes(query) ||
          r.purok.toLowerCase().includes(query)
        );
      });
  }, [rows, tab, q]);

  const approve = (id) => {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "approved" } : r))
    );
    setSelected(null);
  };

  const reject = (id) => {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "rejected" } : r))
    );
    setSelected(null);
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
            value={q}
            onChange={(e) => setQ(e.target.value)}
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
        {filtered.length === 0 ? (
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
                onClick={() => setSelected(r)}
              >
                <div className="admRowMain">
                  <div className="admRowName">{r.name}</div>
                  <div className="admRowMeta">
                    <span className="admRef">{r.id}</span>
                    <span className="admDot">•</span>
                    <span>{r.purok}</span>
                    <span className="admDot">•</span>
                    <span>Submitted {r.submitted}</span>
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
          onClick={() => setSelected(null)}
        >
          <div
            className="admModal"
            role="dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admModalHead">
              <div>
                <div className="admModalTitle">{selected.name}</div>
                <div className="admModalSub">{selected.id}</div>
              </div>

              <button
                className="admModalClose"
                type="button"
                onClick={() => setSelected(null)}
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
                  <div className="admInfoVal">{selected.submitted}</div>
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
                    onClick={() => reject(selected.id)}
                  >
                    <XCircle size={18} /> Reject
                  </button>

                  <button
                    className="admBtnApprove"
                    type="button"
                    onClick={() => approve(selected.id)}
                  >
                    <CheckCircle2 size={18} /> Approve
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
