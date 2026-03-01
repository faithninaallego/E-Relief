import React, { useEffect, useMemo, useState } from "react";
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  limit,
  query,
} from "firebase/firestore";
import { db } from "../firebase";
import { QRCodeCanvas } from "qrcode.react";

const formatDateTime = (ts) => {
  try {
    if (!ts) return "—";
    const d = ts?.toDate ? ts.toDate() : new Date(ts);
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

const capitalize = (s) => {
  if (!s) return "—";
  return s.charAt(0).toUpperCase() + s.slice(1);
};

const normalizeStatus = (s) => String(s || "").toLowerCase();

export default function DashboardHome({ user, onViewDigitalId }) {
  const [nextDistId, setNextDistId] = useState(null);
  const [nextDist, setNextDist] = useState(null);
  const [loadingDist, setLoadingDist] = useState(true);
  const [announcements, setAnnouncements] = useState([]);
  const [loadingAnn, setLoadingAnn] = useState(true);

  // 1) Read app/settings -> nextDistribution
  useEffect(() => {
    const settingsRef = doc(db, "app", "settings");
    const unsub = onSnapshot(
      settingsRef,
      (snap) => {
        const data = snap.exists() ? snap.data() : {};
        setNextDistId(data?.nextDistribution || null);
      },
      (err) => {
        console.error("Settings snapshot error:", err);
        setNextDistId(null);
      }
    );
    return () => unsub();
  }, []);

  // 2) Read distributions/{nextDistId}
  useEffect(() => {
    let unsub = null;
    setLoadingDist(true);
    setNextDist(null);

    if (!nextDistId) {
      setLoadingDist(false);
      return;
    }

    const distRef = doc(db, "distributions", nextDistId);
    unsub = onSnapshot(
      distRef,
      (snap) => {
        if (!snap.exists()) {
          setNextDist(null);
          setLoadingDist(false);
          return;
        }

        const d = snap.data() || {};
        const status = normalizeStatus(d.status);

        if (!status || status === "none") {
          setNextDist(null);
          setLoadingDist(false);
          return;
        }

        setNextDist({
          id: nextDistId,
          title: d.title || "Distribution",
          date: d.date || null,
          startTime: d.startTime || "—",
          endTime: d.endTime || "—",
          location: d.location || "—",
          status,
          note: d.notes || "",
        });
        setLoadingDist(false);
      },
      (err) => {
        console.error("Distribution snapshot error:", err);
        setNextDist(null);
        setLoadingDist(false);
      }
    );

    return () => { if (unsub) unsub(); };
  }, [nextDistId]);

  // 3) Announcements
  useEffect(() => {
    setLoadingAnn(true);
    const qAnn = query(
      collection(db, "announcements"),
      orderBy("createdAt", "desc"),
      limit(5)
    );
    const unsub = onSnapshot(
      qAnn,
      (snap) => {
        const list = snap.docs.map((ds) => {
          const a = ds.data() || {};
          return {
            id: ds.id,
            title: a.title || "Announcement",
            desc: a.desc || a.message || "",
            date: a.createdAt ? formatDateTime(a.createdAt) : "—",
          };
        });
        setAnnouncements(list);
        setLoadingAnn(false);
      },
      (err) => {
        console.warn("Announcements snapshot skipped:", err?.message || err);
        setAnnouncements([]);
        setLoadingAnn(false);
      }
    );
    return () => unsub();
  }, []);

  const statusLabel = useMemo(() => {
    const s = normalizeStatus(nextDist?.status);
    if (!s) return "—";
    if (s === "scheduled") return "Scheduled";
    if (s === "ongoing") return "Ongoing";
    if (s === "completed" || s === "done") return "Completed";
    if (s === "cancelled") return "Cancelled";
    return capitalize(s);
  }, [nextDist?.status]);

  return (
    <>
      <div className="dashWelcome">
        <div className="dashWelcomeTitle">Welcome, {user.name}</div>
        <div className="dashWelcomeSub">Here's your relief registration overview</div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="dashCards">
        <div className="dashCard">
          <div className="dashCardTop">
            <div className="dashCardLabel">Registration Status</div>
          </div>
          <div className="dashCardValue">{capitalize(user.status)}</div>
          <div className="dashCardAccent aGreen" />
        </div>

        <div className="dashCard">
          <div className="dashCardTop">
            <div className="dashCardLabel">Relief Goods Claimed</div>
          </div>
          <div className="dashCardValue">{user.claimed}</div>
          <div className="dashCardAccent aBlue" />
        </div>

        <div className="dashCard">
          <div className="dashCardTop">
            <div className="dashCardLabel">Pending Distributions</div>
          </div>
          <div className="dashCardValue">{user.pending}</div>
          <div className="dashCardAccent aRed" />
        </div>

        <div className="dashCard">
          <div className="dashCardTop">
            <div className="dashCardLabel">Digital ID</div>
          </div>
          <div className="dashCardValue">{user.digitalId}</div>
          <div className="dashCardAccent aOrange" />
        </div>
      </div>

      {/* UPCOMING DISTRIBUTION */}
      <section className="dashPanel">
        <div className="dashPanelTitle">Upcoming Relief Distribution</div>

        {loadingDist ? (
          <div className="dashCallout">
            <div className="dashCalloutRow">
              <span className="lab">Loading:</span>
              <span className="val">Please wait…</span>
            </div>
          </div>
        ) : !nextDist ? (
          <div className="dashCallout">
            <div className="dashCalloutRow">
              <span className="lab">Status:</span>
              <span className="val">No schedule yet</span>
            </div>
            <div className="dashCalloutNote">
              Admin has not set the next distribution. Please check again later.
            </div>
          </div>
        ) : (
          <div className="dashCallout">
            <div className="dashCalloutRow">
              <span className="lab">Title:</span>
              <span className="val">{nextDist.title}</span>
            </div>
            <div className="dashCalloutRow">
              <span className="lab">Date:</span>
              <span className="val">{formatDateTime(nextDist.date)}</span>
            </div>
            <div className="dashCalloutRow">
              <span className="lab">Time:</span>
              <span className="val">{nextDist.startTime} — {nextDist.endTime}</span>
            </div>
            <div className="dashCalloutRow">
              <span className="lab">Venue:</span>
              <span className="val">{nextDist.location}</span>
            </div>
            <div className="dashCalloutRow">
              <span className="lab">Status:</span>
              <span className="val">{statusLabel}</span>
            </div>
            {nextDist.note && nextDist.note.trim() !== "" && (
              <div className="dashCalloutNote">{nextDist.note}</div>
            )}
          </div>
        )}
      </section>

      {/* ✅ DIGITAL ID - locked until approved */}
      <section className="dashPanel dashQrCenter">
        <div className="dashPanelTitle">My Digital ID</div>

        {user.status !== "approved" ? (
          <div className="dashCallout">
            <div className="dashCalloutRow">
              <span className="lab">Status:</span>
              <span className="val">Not Available</span>
            </div>
            <div className="dashCalloutNote">
              Your Digital ID will be available once your registration is approved by the admin.
            </div>
          </div>
        ) : (
          <div className="dashQrPreview">
            {/* ✅ Real QR code using reference number */}
            <QRCodeCanvas
              value={user.reference}
              size={150}
              includeMargin={true}
              className="dashQrImg"
            />
            <div className="dashQrRef">{user.reference}</div>
            <button className="dashQrBar" type="button" onClick={onViewDigitalId}>
              View Full Digital ID
            </button>
          </div>
        )}
      </section>

      {/* ANNOUNCEMENTS */}
      <section className="dashPanel">
        <div className="dashPanelHeader">
          <div className="dashPanelTitle">Latest Announcements</div>
          <button className="dashLinkBtn" type="button">View All</button>
        </div>

        {loadingAnn ? (
          <div className="dashAnnList">
            <div className="dashAnnItem">
              <div className="dashAnnBar" />
              <div className="dashAnnBody">
                <div className="dashAnnTitle">Loading announcements…</div>
                <div className="dashAnnDesc">Please wait.</div>
                <div className="dashAnnDate">—</div>
              </div>
            </div>
          </div>
        ) : announcements.length === 0 ? (
          <div className="dashAnnList">
            <div className="dashAnnItem">
              <div className="dashAnnBar" />
              <div className="dashAnnBody">
                <div className="dashAnnTitle">No announcements yet</div>
                <div className="dashAnnDesc">
                  Admin announcements will appear here automatically.
                </div>
                <div className="dashAnnDate">—</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="dashAnnList">
            {announcements.map((a) => (
              <div key={a.id} className="dashAnnItem">
                <div className="dashAnnBar" />
                <div className="dashAnnBody">
                  <div className="dashAnnTitle">{a.title}</div>
                  <div className="dashAnnDesc">{a.desc}</div>
                  <div className="dashAnnDate">{a.date}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}