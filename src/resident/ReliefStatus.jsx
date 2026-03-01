import { useNavigate, useOutletContext } from "react-router-dom";
import { useEffect, useState } from "react";
import { db } from "../firebase";
import { doc, onSnapshot, getDoc } from "firebase/firestore";

export default function ReliefStatus() {
  const navigate = useNavigate();
  const { user } = useOutletContext();

  const [nextDist, setNextDist] = useState(null);
  const [loadingDist, setLoadingDist] = useState(true);

  const isApproved = user?.status === "approved";

  // ✅ Fetch next distribution from Firestore
  useEffect(() => {
    // First, listen to app/settings to get the nextDistribution ID
    const settingsRef = doc(db, "app", "settings");
    const unsub = onSnapshot(settingsRef, async (snap) => {
      const nextId = snap.data()?.nextDistribution || "";

      if (!nextId) {
        setNextDist(null);
        setLoadingDist(false);
        return;
      }

      // Then fetch that distribution document
      const distSnap = await getDoc(doc(db, "distributions", nextId));
      if (distSnap.exists()) {
        const data = distSnap.data();
        setNextDist({
          title: data.title || "Upcoming Distribution",
          date: data.date?.toDate
            ? data.date.toDate().toLocaleDateString(undefined, {
                month: "long",
                day: "2-digit",
                year: "numeric",
              })
            : "—",
          startTime: data.startTime || "—",
          endTime: data.endTime || "—",
          location: data.location || "—",
          status: data.status || "scheduled",
        });
      } else {
        setNextDist(null);
      }
      setLoadingDist(false);
    });

    return () => unsub();
  }, []);

  if (!isApproved) {
    return (
      <div className="dashLocked">
        <h2>🔒 Relief Status Locked</h2>
        <p>
          Your relief tracking will unlock once your registration is approved by
          the barangay.
        </p>
        <button className="digitalBtn primary" onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
        <button
          className="digitalBtn outline"
          onClick={() => navigate("/dashboard/announcements")}
        >
          View Announcements
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="dashWelcome">
        <div className="dashWelcomeSub">
          View your distribution history and upcoming schedules.
        </div>
      </div>

      {/* HISTORY */}
      <section className="dashPanel rsPanel">
        <div className="rsEmpty">
          <div className="rsBoxIcon">📦</div>
          <div className="rsEmptyTitle">No Relief Goods Claimed Yet</div>
          <div className="rsEmptyText">
            Your distribution history will appear here once you claim relief goods.
            <br />
            Check announcements for upcoming schedules.
          </div>
          <div className="rsEmptyActions">
            <button
              className="rsBtnOutline"
              onClick={() => navigate("/dashboard/announcements")}
            >
              Go to Announcements
            </button>
          </div>
        </div>
      </section>

      {/* ✅ UPCOMING - now dynamic! */}
      <section className="dashPanel rsPanel">
        <div className="dashPanelTitle">Upcoming Distribution</div>

        {loadingDist ? (
          <div className="rsInfo">Loading...</div>
        ) : nextDist ? (
          <div className="rsUpcomingCard">
            <div className="rsRow">
              <strong>{nextDist.title}</strong>
              <span className="rsBadge pending">{nextDist.status}</span>
            </div>
            <div className="rsInfo">
              📅 {nextDist.date} • {nextDist.startTime} – {nextDist.endTime}
            </div>
            <div className="rsInfo">📍 {nextDist.location}</div>
            <button
              className="digitalBtn primary"
              onClick={() => navigate("/dashboard/digital-id")}
            >
              View Digital ID
            </button>
          </div>
        ) : (
          <div className="rsInfo">No upcoming distribution scheduled.</div>
        )}
      </section>
    </>
  );
}