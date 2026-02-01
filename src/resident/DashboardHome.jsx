import React from "react";

export default function DashboardHome({ user, upcoming, announcements, onViewDigitalId }) {
  return (
    <>
      <div className="dashWelcome">
        <div className="dashWelcomeTitle">Welcome, {user.name}</div>
        <div className="dashWelcomeSub">Here’s your relief registration overview</div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="dashCards">
        <div className="dashCard">
          <div className="dashCardTop">
            <div className="dashCardLabel">Registration Status</div>
          </div>
          <div className="dashCardValue">{user.status}</div>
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

      {/* UPCOMING */}
      <section className="dashPanel">
        <div className="dashPanelTitle">Upcoming Relief Distribution</div>

        <div className="dashCallout">
          <div className="dashCalloutRow">
            <span className="lab">Date:</span> <span className="val">{upcoming.date}</span>
          </div>
          <div className="dashCalloutRow">
            <span className="lab">Time:</span> <span className="val">{upcoming.time}</span>
          </div>
          <div className="dashCalloutRow">
            <span className="lab">Venue:</span> <span className="val">{upcoming.venue}</span>
          </div>
          <div className="dashCalloutNote">{upcoming.note}</div>
        </div>
      </section>

      {/* DIGITAL ID (Dashboard Preview) */}
      <section className="dashPanel dashQrCenter">
        <div className="dashPanelTitle">My Digital ID</div>

        <div className="dashQrPreview">
          <img src="/qr-placeholder.png" alt="QR Code" className="dashQrImg" />
          <div className="dashQrRef">{user.reference}</div>

          <button className="dashQrBar" type="button" onClick={onViewDigitalId}>
            View Full Digital ID
          </button>
        </div>
      </section>

      {/* ANNOUNCEMENTS */}
      <section className="dashPanel">
        <div className="dashPanelHeader">
          <div className="dashPanelTitle">Latest Announcements</div>
          <button className="dashLinkBtn" type="button">View All</button>
        </div>

        <div className="dashAnnList">
          {announcements.map((a) => (
            <div key={a.title} className="dashAnnItem">
              <div className="dashAnnBar" />
              <div className="dashAnnBody">
                <div className="dashAnnTitle">{a.title}</div>
                <div className="dashAnnDesc">{a.desc}</div>
                <div className="dashAnnDate">{a.date}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
