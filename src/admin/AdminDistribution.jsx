import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles.css";
import { ChevronLeft, Plus, Search, ChevronRight } from "lucide-react";

export default function AdminDistribution() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all"); // all | upcoming | ongoing | completed

  const [dists] = useState([
    {
      id: "DIST-2026-001",
      title: "Rice & Canned Goods",
      date: "Jan 28, 2026",
      time: "9:00 AM",
      location: "Barangay Hall",
      status: "upcoming",
      claimed: 0,
      total: 120,
    },
    {
      id: "DIST-2026-000",
      title: "Hygiene Kits",
      date: "Jan 20, 2026",
      time: "1:00 PM",
      location: "Covered Court",
      status: "completed",
      claimed: 95,
      total: 95,
    },
  ]);

  const nextDist = useMemo(() => {
    const upcoming = dists.filter((d) => d.status === "upcoming");
    return upcoming[0] || null;
  }, [dists]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return dists
      .filter((d) => (status === "all" ? true : d.status === status))
      .filter((d) => {
        if (!query) return true;
        return (
          d.title.toLowerCase().includes(query) ||
          d.id.toLowerCase().includes(query) ||
          d.location.toLowerCase().includes(query)
        );
      });
  }, [dists, q, status]);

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
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title, ID, location..."
            />
          </div>

          <button className="admNewBtn" type="button" onClick={() => alert("Demo: open New Distribution modal")}>
            <Plus size={18} /> New Distribution
          </button>
        </div>
      </div>

      {/* NEXT DISTRIBUTION CARD */}
      {nextDist && (
        <div className="admNextCard2">
          <div className="admNextLeft">
            <div className="admNextLabel">Next Distributions</div>
            <div className="admNextName2">{nextDist.title}</div>
          </div>

          <div className="admNextMeta2">
            <div className="admNextMetaRow">
              <span>When:</span> <b>{nextDist.date} — {nextDist.time}</b>
            </div>
            <div className="admNextMetaRow">
              <span>Where:</span> <b>{nextDist.location}</b>
            </div>
          </div>

          <button
            className="admOpenBtn2"
            type="button"
            onClick={() => alert("Demo: open distribution")}
          >
            Open <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* TABS */}
      <div className="admTabs2">
        {["all", "upcoming", "ongoing", "completed"].map((t) => (
          <button
            key={t}
            className={`admTab2 ${status === t ? "active" : ""}`}
            type="button"
            onClick={() => setStatus(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {/* LIST PANEL */}
      <div className="admPanel2">
        {filtered.length === 0 ? (
          <div className="admEmpty2">
            <div className="admEmptyTitle2">No distributions</div>
            <div className="admEmptySub2">Try a different keyword or filter.</div>
          </div>
        ) : (
          <div className="admDistList2">
            {filtered.map((d) => (
              <button
                key={d.id}
                className="admDistItem2"
                type="button"
                onClick={() => alert(`Demo: open ${d.id}`)}
              >
                <div className="admDistItemMain">
                  <div className="admDistItemTitle">{d.title}</div>
                  <div className="admDistItemMeta">
                    <b>{d.id}</b>
                    <span className="dot">•</span>
                    <span>{d.date}, {d.time}</span>
                    <span className="dot">•</span>
                    <span>{d.location}</span>
                  </div>
                </div>

                <div className="admDistItemRight">
                  <span className={`admBadge2 ${d.status}`}>{d.status}</span>
                  <div className="admClaim2">{d.claimed}/{d.total} claimed</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
