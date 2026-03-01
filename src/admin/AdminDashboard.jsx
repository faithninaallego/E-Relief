import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles.css";
import { ChevronRight, Clock, User, ArrowRight } from "lucide-react";

import {
  collection,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
  doc,
} from "firebase/firestore";
import { db } from "../firebase";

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

// Firestore Timestamp -> readable date+time
const formatDateTime = (ts) => {
  try {
    if (!ts) return "—";
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleString(undefined, {
      month: "short",
      day: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "—";
  }
};

// How long ago from now
const timeAgo = (ts) => {
  try {
    if (!ts) return null;
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    const diff = Math.floor((Date.now() - d.getTime()) / 1000);
    if (diff < 60) return "Just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  } catch {
    return null;
  }
};

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalRegistrations: 0,
    pendingApprovals: 0,
    inventoryItems: 0,
    lowStock: 0,
  });

  const [approvalQueue, setApprovalQueue] = useState([]);
  const [nextDistribution, setNextDistribution] = useState(null);
  const [loadingDistribution, setLoadingDistribution] = useState(true);

  // ✅ Live totals + pending count
  useEffect(() => {
    const unsubTotal = onSnapshot(
      collection(db, "residents"),
      (snap) => {
        const total = snap.size;
        let pending = 0;
        snap.forEach((d) => {
          const s = String(d.data()?.status || "pending").toLowerCase();
          if (s === "pending") pending += 1;
        });
        setStats((prev) => ({ ...prev, totalRegistrations: total, pendingApprovals: pending }));
      },
      (err) => console.error("Residents snapshot error:", err)
    );
    return () => unsubTotal();
  }, []);

  // ✅ Live top 5 pending approvals (now also grabs createdAt for timeAgo)
  useEffect(() => {
    const qPending = query(
      collection(db, "residents"),
      where("status", "==", "pending"),
      orderBy("createdAt", "desc"),
      limit(5)
    );

    const unsubQueue = onSnapshot(
      qPending,
      (snap) => {
        const list = snap.docs.map((docSnap) => {
          const data = docSnap.data() || {};
          const prof = data.profile || {};
          const name =
            `${prof.firstName || ""} ${prof.middleName || ""} ${prof.lastName || ""}`
              .replace(/\s+/g, " ")
              .trim() || "Resident";

          return {
            name,
            ref: data.reference || docSnap.id,
            date: formatDate(data.createdAt),
            ago: timeAgo(data.createdAt),
            rawTs: data.createdAt,
          };
        });
        setApprovalQueue(list);
      },
      (err) => console.error("Pending queue snapshot error:", err)
    );

    return () => unsubQueue();
  }, []);

  // ✅ Inventory + Low Stock
  useEffect(() => {
    const unsubInv = onSnapshot(
      collection(db, "inventory"),
      (snap) => {
        let low = 0;
        snap.forEach((d) => {
          const data = d.data() || {};
          const qty = Number(data.quantity ?? data.qty ?? data.stock ?? data.remaining ?? 0) || 0;
          const min = Number(data.minStock ?? data.threshold ?? data.lowStockThreshold ?? 0) || 0;
          if (min > 0 && qty <= min) low += 1;
        });
        setStats((prev) => ({ ...prev, inventoryItems: snap.size, lowStock: low }));
      },
      (err) => console.warn("Inventory snapshot skipped:", err?.message || err)
    );
    return () => unsubInv();
  }, []);

  // ✅ LIVE Next Distribution
  useEffect(() => {
    setLoadingDistribution(true);
    const settingsRef = doc(db, "app", "settings");

    const unsubSettings = onSnapshot(
      settingsRef,
      (settingsSnap) => {
        const settings = settingsSnap.data() || {};
        const nextId = settings.nextDistribution;

        if (!nextId) {
          setNextDistribution(null);
          setLoadingDistribution(false);
          return;
        }

        const distRef = doc(db, "distributions", nextId);
        const unsubDist = onSnapshot(
          distRef,
          (distSnap) => {
            if (!distSnap.exists()) {
              setNextDistribution(null);
              setLoadingDistribution(false);
              return;
            }
            const d = distSnap.data() || {};
            setNextDistribution({
              id: distSnap.id,
              title: d.title || "Distribution",
              date: d.date || null,
              startTime: d.startTime || "—",
              endTime: d.endTime || "—",
              location: d.location || "—",
              status: String(d.status || "scheduled").toLowerCase(),
            });
            setLoadingDistribution(false);
          },
          (err) => {
            console.error("Distribution doc listen error:", err);
            setNextDistribution(null);
            setLoadingDistribution(false);
          }
        );
        return () => unsubDist();
      },
      (err) => {
        console.error("Settings listen error:", err);
        setNextDistribution(null);
        setLoadingDistribution(false);
      }
    );
    return () => unsubSettings();
  }, []);

  const distStatusLabel = (s) => {
    const v = String(s || "").toLowerCase();
    if (v === "scheduled") return "Scheduled";
    if (v === "ongoing") return "Ongoing";
    if (v === "completed") return "Completed";
    if (v === "cancelled") return "Cancelled";
    return v ? v.charAt(0).toUpperCase() + v.slice(1) : "—";
  };

  const distPillClass = (s) => {
    const v = String(s || "").toLowerCase();
    if (v === "completed") return "ok";
    if (v === "ongoing") return "warn";
    if (v === "cancelled") return "danger";
    return "warn";
  };

  return (
    <div className="admPageWrap">
      <div className="admPageTop">
        <div className="admPageTitleBlock">
          <div className="admPageSub">
            Monitor registrations, review pending applications, and track operational readiness.
          </div>
        </div>
      </div>

      {/* ── Hero grid ─────────────────────────── */}
      <div className="admHeroGrid">
        <section className="admHeroCard">
          <div className="admHeroHead">
            <div>
              <div className="admHeroTitle">Pending Approvals</div>
              <div className="admHeroSub">Applications awaiting verification</div>
            </div>
            <button
              className="adminBtnPrimary"
              type="button"
              onClick={() => navigate("/admin/residents")}
            >
              Review Applications <ChevronRight size={16} />
            </button>
          </div>

          <div className="admHeroValue brandOrange">{stats.pendingApprovals}</div>

          <div className="admHeroMeta">
            <span className="admPill warn">Action required</span>
            <span className="admMuted">
              Review pending registrations to proceed with distribution access.
            </span>
          </div>
        </section>

        <section className="admHeroCard">
          <div className="admHeroHead">
            <div>
              <div className="admHeroTitle">Next Distribution</div>
              <div className="admHeroSub">Upcoming schedule and readiness status</div>
            </div>
            <button
              className="adminBtnGhost"
              type="button"
              onClick={() => navigate("/admin/distribution")}
            >
              Manage <ChevronRight size={16} />
            </button>
          </div>

          {loadingDistribution ? (
            <div className="admEmpty" style={{ padding: "14px 0" }}>
              <div className="admEmptyTitle">Loading schedule...</div>
              <div className="admEmptySub">Please wait.</div>
            </div>
          ) : !nextDistribution ? (
            <div className="admEmpty" style={{ padding: "14px 0" }}>
              <div className="admEmptyTitle">No distribution scheduled</div>
              <div className="admEmptySub">
                Set app/settings.nextDistribution to show it here.
              </div>
            </div>
          ) : (
            <div className="admHeroDist">
              <div className="admDistRow">
                <span className="admMuted">Title</span>
                <b>{nextDistribution.title}</b>
              </div>
              <div className="admDistRow">
                <span className="admMuted">Schedule</span>
                <b>{formatDateTime(nextDistribution.date)}</b>
              </div>
              <div className="admDistRow">
                <span className="admMuted">Time</span>
                <b>{nextDistribution.startTime} — {nextDistribution.endTime}</b>
              </div>
              <div className="admDistRow">
                <span className="admMuted">Location</span>
                <b>{nextDistribution.location}</b>
              </div>
              <div className="admDistRow">
                <span className="admMuted">Status</span>
                <span className={`admPill ${distPillClass(nextDistribution.status)}`}>
                  {distStatusLabel(nextDistribution.status)}
                </span>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* ── Mini stats ────────────────────────── */}
      <div className="admMiniStats">
        <div className="admMiniCard">
          <div className="admMiniLabel">Total Registrations</div>
          <div className="admMiniValue">{stats.totalRegistrations}</div>
          <div className="admMiniHint">All submitted applications</div>
        </div>
        <div className="admMiniCard">
          <div className="admMiniLabel">Inventory Items</div>
          <div className="admMiniValue">{stats.inventoryItems}</div>
          <div className="admMiniHint">Tracked supply categories</div>
        </div>
        <div className="admMiniCard">
          <div className="admMiniLabel">Low Stock Alerts</div>
          <div className="admMiniValue">{stats.lowStock}</div>
          <div className="admMiniHint">Items below minimum threshold</div>
        </div>
      </div>

      {/* ── ✨ ENHANCED Approval Queue ─────────── */}
      <section className="admPanel">
        <div className="admPanelHead">
          <div>
            <div className="admPanelTitle">Approval Queue</div>
            <div className="admPanelSub">Most recent applications awaiting review</div>
          </div>

          {/* ✨ Enhanced View All button */}
          <button
            className="admViewAllBtn"
            type="button"
            onClick={() => navigate("/admin/residents")}
          >
            View all
            {stats.pendingApprovals > 0 && (
              <span className="admViewAllBadge">{stats.pendingApprovals}</span>
            )}
            <ArrowRight size={14} />
          </button>
        </div>

        {/* ✨ Enhanced queue rows */}
        <div className="admQueue">
          {approvalQueue.length === 0 ? (

            /* ✨ Enhanced empty state */
            <div className="admQueueEmpty">
              <div className="admQueueEmptyIcon">📋</div>
              <div className="admQueueEmptyTitle">No pending applications</div>
              <div className="admQueueEmptySub">
                All registrations have been reviewed. New submissions will appear here automatically.
              </div>
              <button
                className="admQueueEmptyBtn"
                type="button"
                onClick={() => navigate("/admin/residents")}
              >
                View all residents <ArrowRight size={13} />
              </button>
            </div>

          ) : (
            approvalQueue.map((r, i) => (
              <button
                key={r.ref}
                className="admQueueRow"
                type="button"
                onClick={() => navigate("/admin/residents")}
                style={{ animationDelay: `${i * 60}ms` }}
              >
                {/* Left: avatar + info */}
                <div className="admQueueLeft">
                  <div className="admQueueAvatar">
                    {r.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="admQueueMain">
                    <div className="admQueueName">{r.name}</div>
                    <div className="admQueueSub">
                      <span className="admQueueRef">{r.ref}</span>
                      <span className="admDot">•</span>
                      <span className="admQueueDate">
                        <Clock size={10} style={{ marginRight: 3, verticalAlign: "middle" }} />
                        {r.ago || r.date}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: pending pill + arrow */}
                <div className="admQueueRight">
                  <span className="admQueuePill">Pending</span>
                  <ChevronRight size={16} className="admQueueArrow" />
                </div>
              </button>
            ))
          )}
        </div>

        {/* ✨ Footer hint when there are items */}
        {approvalQueue.length > 0 && (
          <div className="admQueueFooter">
            Showing {approvalQueue.length} of {stats.pendingApprovals} pending
            {stats.pendingApprovals > approvalQueue.length && (
              <button
                className="admQueueFooterLink"
                type="button"
                onClick={() => navigate("/admin/residents")}
              >
                View {stats.pendingApprovals - approvalQueue.length} more →
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}