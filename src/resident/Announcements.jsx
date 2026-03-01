import { useEffect, useState } from "react";
import { useOutletContext, useNavigate } from "react-router-dom";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";

export default function Announcements() {
  const navigate = useNavigate();
  const { user } = useOutletContext();
  const isApproved = user?.status === "approved";

  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ Fetch from Firestore in real-time
  useEffect(() => {
    const qy = query(collection(db, "announcements"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(qy, (snap) => {
      setAnnouncements(snap.docs.map((d) => ({
        id: d.id,
        title: d.data().title || "Announcement",
        type: d.data().tag || "Update",
        desc: d.data().desc || "",
        date: d.data().createdAt?.toDate().toLocaleDateString("en-US", {
          month: "short", day: "2-digit", year: "numeric"
        }) || "—",
      })));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  if (!isApproved) {
    return (
      <>
        <div className="dashWelcome">
          <div className="dashWelcomeSub">Updates are available once your registration is approved.</div>
        </div>
        <section className="dashPanel annPanel">
          <div className="dashPanelTitle">Announcements</div>
          <div className="dashLockedBox">
            <div className="dashLockedTitle">Announcements are currently unavailable</div>
            <div className="dashLockedText">Your registration is still under review.</div>
            <button type="button" className="digitalBtn primary" onClick={() => navigate("/dashboard")}>
              Back to Dashboard
            </button>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <div className="dashWelcome">
        <div className="dashWelcomeSub">Official updates from your barangay.</div>
      </div>
      <section className="dashPanel annPanel">
        <div className="dashPanelTitle">Announcements</div>
        {loading ? (
          <div className="annCard"><div className="annTitle">Loading...</div></div>
        ) : announcements.length === 0 ? (
          <div className="annCard"><div className="annTitle">No announcements yet.</div></div>
        ) : (
          <div className="annList">
            {announcements.map((a) => (
              <div className="annCard" key={a.id}>
                <div className="annTop">
                  <div className="annTitle">{a.title}</div>
                  <span className={`annBadge ${a.type.toLowerCase()}`}>{a.type}</span>
                </div>
                <div className="annDesc">{a.desc}</div>
                <div className="annDate">{a.date}</div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}