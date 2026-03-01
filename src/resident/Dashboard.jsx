import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import "../styles.css";
import {
  LayoutDashboard,
  User,
  IdCard,
  Package,
  Megaphone,
  LogOut,
  Bell,
  Menu,
  X,
} from "lucide-react";

import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import DashboardHome from "./DashboardHome";

const NavItem = ({ k, label, Icon, activePath, onClick, disabled }) => {
  const active = activePath === k;
  return (
    <button
      className={`dashItem ${active ? "active" : ""} ${disabled ? "disabled" : ""}`}
      type="button"
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      title={disabled ? "Available after approval" : ""}
    >
      <span className="dashIco"><Icon size={18} /></span>
      <span className="dashLabel">{label}</span>
    </button>
  );
};

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);

  const closeMobile = () => setMobileOpen(false);

  const activeKey = location.pathname.includes("/dashboard/profile")
    ? "profile"
    : location.pathname.includes("/dashboard/digital-id")
    ? "id"
    : location.pathname.includes("/dashboard/relief-status")
    ? "relief"
    : location.pathname.includes("/dashboard/announcements")
    ? "ann"
    : "dashboard";

  const isDashboardHome = activeKey === "dashboard";

  useEffect(() => {
    const loadUser = async () => {
      try {
        setLoadingUser(true);

        const ref =
          localStorage.getItem("residentRef") ||
          sessionStorage.getItem("residentRef");

        if (!ref) {
          navigate("/login");
          return;
        }

        const snap = await getDoc(doc(db, "residents", ref));
        if (!snap.exists()) {
          localStorage.removeItem("residentRef");
          sessionStorage.removeItem("residentRef");
          navigate("/login");
          return;
        }

        const data = snap.data();
        const status = String(data.status || "pending").toLowerCase();
        const displayName = data?.profile?.firstName
          ? `${data.profile.firstName} ${data.profile.middleName || ""} ${data.profile.lastName || ""}`.replace(/\s+/g, " ")
          : "Resident";

        setUser({
          reference: ref,
          name: displayName,
          status,
          claimed: data.claimed ?? 0,
          pending: data.pending ?? 0,
          // ✅ Show "Not Available" if pending, "Active" if approved
          digitalId: status === "approved" ? (data.digitalId || "Active") : "Not Available",
          raw: data,
        });
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingUser(false);
      }
    };

    loadUser();
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem("residentRef");
    sessionStorage.removeItem("residentRef");
    navigate("/login");
  };

  if (loadingUser) {
    return (
      <div className="dashPage dashWhiteBg">
        <div className="dashMain" style={{ padding: 24 }}>
          Loading dashboard...
        </div>
      </div>
    );
  }

  if (!user) return null;

  const isApproved = user.status === "approved";
  const isPending = user.status === "pending";

  return (
    <div className="dashPage dashWhiteBg">
      <div
        className={`dashBackdrop ${mobileOpen ? "show" : ""}`}
        onClick={closeMobile}
        role="button"
        tabIndex={0}
        aria-label="Close menu"
      />

      <aside className={`dashSide ${collapsed ? "collapsed" : ""} ${mobileOpen ? "mobileOpen" : ""}`}>
        <div className="dashBrand">
          <div className="dashSeal" />
          <div className="dashBrandText">
            <div className="dashBrandTop">
              <span className="dashBrandName dashBrandOrange">E-Relief</span>
            </div>
            <div className="dashBrandOrg">Community Portal</div>
            <div className="dashBrandSub">Resident Portal</div>
          </div>
          <button className="dashCloseMobile" type="button" onClick={closeMobile} aria-label="Close sidebar">
            <X size={18} />
          </button>
        </div>

        <nav className="dashNav">
          <NavItem k="dashboard" label="Dashboard" Icon={LayoutDashboard} activePath={activeKey}
            onClick={() => { navigate("/dashboard"); closeMobile(); }} />
          <NavItem k="profile" label="My Profile" Icon={User} activePath={activeKey}
            onClick={() => { navigate("/dashboard/profile"); closeMobile(); }} />
          <NavItem k="id" label="My Digital ID" Icon={IdCard} activePath={activeKey}
            disabled={!isApproved}
            onClick={() => { navigate("/dashboard/digital-id"); closeMobile(); }} />
          <NavItem k="relief" label="Relief Status" Icon={Package} activePath={activeKey}
            disabled={!isApproved}
            onClick={() => { navigate("/dashboard/relief-status"); closeMobile(); }} />
          <NavItem k="ann" label="Announcements" Icon={Megaphone} activePath={activeKey}
            onClick={() => { navigate("/dashboard/announcements"); closeMobile(); }} />
        </nav>

        <div className="dashSideBottom">
          <button className="dashLogout" type="button" onClick={logout}>
            <span className="dashIco" aria-hidden="true"><LogOut size={18} /></span>
            <span className="dashLabel">Logout</span>
          </button>
        </div>
      </aside>

      <div className="dashMain">
        <header className="dashTop">
          <div className="dashTopLeft">
            <button className="dashBurger mobileOnly" type="button" onClick={() => setMobileOpen(true)} aria-label="Open menu">
              <Menu size={18} />
            </button>
            <button className="dashBurger desktopOnly" type="button" onClick={() => setCollapsed((v) => !v)} aria-label="Toggle sidebar">
              <Menu size={18} />
            </button>
            <div className="dashTopTitle">
              {activeKey === "profile" ? "My Profile"
                : activeKey === "id" ? "My Digital ID"
                : activeKey === "relief" ? "Relief Status"
                : activeKey === "ann" ? "Announcements"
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
                <div className="dashUserEmail">{user.name}</div>
                <div className="dashUserRef">{user.reference}</div>
                <div className="dashUserRef">Status: {user.status.toUpperCase()}</div>
              </div>
            </div>
          </div>
        </header>

        <div className="dashContent">
          {isPending && (
            <div className="dashPendingBanner">
              🟡 Your registration is still <b>PENDING</b>. You can monitor updates here.
            </div>
          )}

          {isDashboardHome ? (
            <DashboardHome
              user={user}
              onViewDigitalId={() => navigate("/dashboard/digital-id")}
            />
          ) : (
            <Outlet context={{ user }} />
          )}
        </div>
      </div>
    </div>
  );
}