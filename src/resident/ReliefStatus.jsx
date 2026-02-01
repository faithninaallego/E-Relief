import { useNavigate } from "react-router-dom";

export default function ReliefStatus() {
  const navigate = useNavigate();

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

          <div className="rsEmptyTitle">
            No Relief Goods Claimed Yet
          </div>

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

      {/* UPCOMING */}
      <section className="dashPanel rsPanel">

        <div className="dashPanelTitle">Upcoming Distribution</div>

        <div className="rsUpcomingCard">

          <div className="rsRow">
            <strong>General Relief Package</strong>
            <span className="rsBadge pending">Pending</span>
          </div>

          <div className="rsInfo">
            📅 January 25, 2026 • 8:00 AM – 5:00 PM
          </div>

          <div className="rsInfo">
            📍 Barangay Hall
          </div>

          <button
            className="digitalBtn primary"
            onClick={() => navigate("/dashboard/digital-id")}
          >
            View Digital ID
          </button>

        </div>

      </section>
    </>
  );
}
