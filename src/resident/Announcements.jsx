import { useMemo } from "react";

export default function Announcements() {
  const announcements = useMemo(
    () => [
      {
        title: "Relief Distribution Schedule",
        type: "Important",
        desc: "Next relief goods distribution at Barangay Hall.",
        date: "Jan 25, 2026",
      },
      {
        title: "New Registration Period",
        type: "Update",
        desc: "Open registration for new residents until Feb 15.",
        date: "Jan 20, 2026",
      },
      {
        title: "Barangay Assembly",
        type: "Event",
        desc: "Monthly meeting on January 30, 2026.",
        date: "Jan 18, 2026",
      },
    ],
    []
  );

  return (
    <>
      <div className="dashWelcome">
        <div className="dashWelcomeSub">
          Latest updates from Barangay Cabitoonan.
        </div>
      </div>

      <section className="dashPanel annPanel">
        <div className="dashPanelTitle">Announcements</div>

        <div className="annList">
          {announcements.map((a) => (
            <div className="annCard" key={a.title}>
              <div className="annTop">
                <div className="annTitle">{a.title}</div>
                <span className={`annBadge ${a.type.toLowerCase()}`}>
                  {a.type}
                </span>
              </div>

              <div className="annDesc">{a.desc}</div>
              <div className="annDate">{a.date}</div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
