import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import "../styles.css";
import { ChevronRight } from "lucide-react";

export default function AdminDashboard() {
  const navigate = useNavigate();

  // mock stats (replace later)
  const stats = useMemo(
    () => ({
      totalResidents: 1,
      pendingApprovals: 156,
      inventoryItems: 8,
      lowStock: 3,
    }),
    []
  );

  const approvalQueue = useMemo(
    () => [
      { name: "Juan dela Cruz", ref: "ERF-2026-00742", date: "Jan 18, 2026" },
      { name: "Maria Santos", ref: "ERF-2026-00743", date: "Jan 18, 2026" },
      { name: "Pedro Reyes", ref: "ERF-2026-00744", date: "Jan 19, 2026" },
      { name: "Ana Flores", ref: "ERF-2026-00745", date: "Jan 20, 2026" },
      { name: "Jose Dela Peña", ref: "ERF-2026-00746", date: "Jan 20, 2026" },
    ],
    []
  );

  return (
    <div className="admPageWrap">
      {/* TOP (same style as your other pages) */}
      <div className="admPageTop">
        <div className="admPageTitleBlock">
          <div className="admPageSub">
            Quick overview of approvals, schedules, and inventory status.
          </div>
        </div>
      </div>

      {/* HERO GRID (task-first) */}
      <div className="admHeroGrid">
        {/* Pending approvals */}
        <section className="admHeroCard">
          <div className="admHeroHead">
            <div>
              <div className="admHeroTitle">Pending Approvals</div>
              <div className="admHeroSub">Residents waiting for verification</div>
            </div>

            <button
              className="adminBtnPrimary"
              type="button"
              onClick={() => navigate("/admin/residents")}
            >
              Review now <ChevronRight size={16} />
            </button>
          </div>

          <div className="admHeroValue brandOrange">{stats.pendingApprovals}</div>

          <div className="admHeroMeta">
            <span className="admPill warn">Needs review</span>
            <span className="admMuted">
              Process approvals to continue distributions.
            </span>
          </div>
        </section>

        {/* Next distribution */}
        <section className="admHeroCard">
          <div className="admHeroHead">
            <div>
              <div className="admHeroTitle">Next Distribution</div>
              <div className="admHeroSub">Upcoming schedule & status</div>
            </div>

            <button 
              className="adminBtnGhost"
              type="button"
              onClick={() => navigate("/admin/distribution")}
            >
              Open <ChevronRight size={16} />
            </button>
          </div>

          <div className="admHeroDist">
            <div className="admDistRow">
              <span className="admMuted">Schedule</span>
              <b>Jan 28, 2026 — 9:00 AM</b>
            </div>

            <div className="admDistRow">
              <span className="admMuted">Location</span>
              <b>Barangay Hall</b>
            </div>

            <div className="admDistRow">
              <span className="admMuted">Status</span>
              <span className="admPill ok">Ready</span>
            </div>
          </div>
        </section>
      </div>

      {/* MINI STATS */}
      <div className="admMiniStats">
        <div className="admMiniCard">
          <div className="admMiniLabel">Total Residents</div>
          <div className="admMiniValue">{stats.totalResidents}</div>
          <div className="admMiniHint">Registered residents</div>
        </div>

        <div className="admMiniCard">
          <div className="admMiniLabel">Inventory Items</div>
          <div className="admMiniValue">{stats.inventoryItems}</div>
          <div className="admMiniHint">Unique categories</div>
        </div>

        <div className="admMiniCard">
          <div className="admMiniLabel">Low Stock</div>
          <div className="admMiniValue">{stats.lowStock}</div>
          <div className="admMiniHint">Below threshold</div>
        </div>
      </div>

      {/* APPROVAL QUEUE */}
      <section className="admPanel">
        <div className="admPanelHead">
          <div>
            <div className="admPanelTitle">Approval Queue</div>
            <div className="admPanelSub">Top pending residents</div>
          </div>

          <button
            className="adminLinkBtn"
            type="button"
            onClick={() => navigate("/admin/residents")}
          >
            View all
          </button>
        </div>

        <div className="admQueue">
          {approvalQueue.map((r) => (
            <button
              key={r.ref}
              className="admQueueRow"
              type="button"
              onClick={() => navigate("/admin/residents")}
            >
              <div className="admQueueMain">
                <div className="admQueueName">{r.name}</div>
                <div className="admQueueSub">
                  <span>{r.ref}</span>
                  <span className="admDot">•</span>
                  <span>{r.date}</span>
                </div>
              </div>
              <ChevronRight size={18} className="admQueueArrow" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
