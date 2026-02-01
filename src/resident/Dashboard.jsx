import React, { useMemo, useState, useEffect } from "react";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import qrPlaceholder from "../assets/images/qr-placeholder.png";
import "../styles.css";

import {
  LayoutDashboard,
  User,
  IdCard,
  Package,
  Megaphone,
  Settings,
  LogOut,
  Bell,
  Menu,
  X,
} from "lucide-react";


export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [active, setActive] = useState("dashboard");

  useEffect(() => {
    if (location.pathname === "/dashboard") setActive("dashboard");
    else if (location.pathname.startsWith("/dashboard/profile")) setActive("profile");
    else if (location.pathname.startsWith("/dashboard/digital-id")) setActive("id");
    else if (location.pathname.startsWith("/dashboard/relief-status")) setActive("relief");
    else if (location.pathname.startsWith("/dashboard/announcements")) setActive("ann");
  }, [location.pathname]);

  const closeMobile = () => setMobileOpen(false);

  const user = useMemo(
    () => ({
      name: "Juan Dalisay Cruz",
      email: "juan.cruz@gmail.com",
      reference: "ERF-2026-00742",
      status: "Approved",
      claimed: 0,
      pending: 1,
      digitalId: "Active",
    }),
    []
  );

  const upcoming = useMemo(
    () => ({
      date: "January 25, 2026",
      time: "8:00 AM – 5:00 PM",
      venue: "Barangay Hall",
      note: "Bring your Digital ID QR Code",
    }),
    []
  );

  const announcements = useMemo(
    () => [
      {
        title: "Relief Distribution Schedule",
        desc: "Next relief goods distribution at Barangay Hall",
        date: "Jan 25, 2026",
      },
      {
        title: "New Registration Period",
        desc: "Open registration for new residents until Feb 15",
        date: "Jan 20, 2026",
      },
      {
        title: "Barangay Assembly",
        desc: "Monthly meeting on January 30, 2026",
        date: "Jan 18, 2026",
      },
    ],
    []
  );

  const NavItem = ({ k, label, Icon, to }) => (
    <button
      className={`dashItem ${active === k ? "active" : ""}`}
      onClick={() => {
        setActive(k);
        if (to) navigate(to);
        closeMobile();
      }}
      type="button"
    >
      <span className="dashIco">
        <Icon size={18} />
      </span>
      <span className="dashLabel">{label}</span>
    </button>
  );

  const isDashboardHome = location.pathname === "/dashboard";

  return (
    <div className="dashPage dashWhiteBg">
      <div
        className={`dashBackdrop ${mobileOpen ? "show" : ""}`}
        onClick={closeMobile}
        role="button"
        tabIndex={0}
        aria-label="Close menu"
      />

      <aside
        className={`dashSide ${collapsed ? "collapsed" : ""} ${
          mobileOpen ? "mobileOpen" : ""
        }`}
      >
        <div className="dashBrand">
          <div className="dashSeal" />

          <div className="dashBrandText">
            <div className="dashBrandTop">
              <span className="dashBrandName dashBrandOrange">E-Relief</span>
            </div>
            <div className="dashBrandOrg">Barangay Cabitoonan</div>
            <div className="dashBrandSub">Resident Portal</div>
          </div>

          <button
            className="dashCloseMobile"
            type="button"
            onClick={closeMobile}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="dashNav">
          <NavItem k="dashboard" label="Dashboard" Icon={LayoutDashboard} to="/dashboard" />
          <NavItem k="profile" label="My Profile" Icon={User} to="/dashboard/profile" />
          <NavItem k="id" label="My Digital ID" Icon={IdCard} to="/dashboard/digital-id" />
          <NavItem k="relief" label="Relief Status" Icon={Package} to="/dashboard/relief-status" />
          <NavItem k="ann" label="Announcements" Icon={Megaphone} to="/dashboard/announcements" />
        </nav>

        <div className="dashSideBottom">
          <button className="dashLogout" type="button" onClick={() => navigate("/login")}>
            <span className="dashIco" aria-hidden="true">
              <LogOut size={18} />
            </span>
            <span className="dashLabel">Logout</span>
          </button>
        </div>
      </aside>

      <div className="dashMain">
        <header className="dashTop">
          <div className="dashTopLeft">
            <button
              className="dashBurger mobileOnly"
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>

            <button
              className="dashBurger desktopOnly"
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              aria-label="Toggle sidebar"
              title="Toggle sidebar"
            >
              <Menu size={18} />
            </button>

            <div className="dashTopTitle">
              {active === "profile"
                ? "My Profile"
                : active === "id"
                ? "My Digital ID"
                : active === "relief"
                ? "Relief Status"
                : active === "ann"
                ? "Announcements"
                : active === "settings"
                ? "Settings"
                : "Dashboard"}
            </div>
          </div>

          <div className="dashTopRight">
            <button className="dashIconBtn" type="button" aria-label="Notifications">
              <Bell size={18} />
            </button>

            <div className="dashUser">
              <div className="dashAvatar">{user.name?.trim()?.[0]?.toUpperCase() || "U"}</div>
              <div className="dashUserMeta">
                <div className="dashUserEmail">{user.email}</div>
                <div className="dashUserRef">{user.reference}</div>
              </div>
            </div>
          </div>
        </header>

        <div className="dashContent">
          {isDashboardHome ? (
            <>
              <div className="dashWelcome">
                <div className="dashWelcomeTitle">Welcome, {user.name}</div>
                <div className="dashWelcomeSub">Here’s your relief registration overview</div>
              </div>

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

              <section className="dashPanel dashQrCenter">
                <div className="dashPanelTitle">My Digital ID</div>

                <div className="dashQrPreview">
                  {/* ✅ Use imported image so it always works in Vite */}
                  <img src={qrPlaceholder} alt="QR Code" className="dashQrImg" />

                  <div className="dashQrRef">{user.reference}</div>

                  <button
                    className="dashQrBar"
                    type="button"
                    onClick={() => navigate("/dashboard/digital-id")}
                  >
                    View Full Digital ID
                  </button>
                </div>
              </section>

              <section className="dashPanel">
                <div className="dashPanelHeader">
                  <div className="dashPanelTitle">Latest Announcements</div>
                  <button className="dashLinkBtn" type="button">
                    View All
                  </button>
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
          ) : (
            <Outlet context={{ user }} />
          )}
        </div>
      </div>
    </div>
  );
}
