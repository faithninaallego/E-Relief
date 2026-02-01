import React, { useMemo, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import "../styles.css";
import {
  LayoutDashboard,
  Users,
  PackageCheck,
  Boxes,
  LineChart,
  Megaphone,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const admin = useMemo(
    () => ({
      name: "Admin User",
      email: "admin@cabitoonan.gov.ph",
      role: "Barangay Staff",
    }),
    []
  );

  const closeMobile = () => setMobileOpen(false);

  const NavItem = ({ label, Icon, to }) => {
    const active = location.pathname === to;
    return (
      <button
        className={`aNavItem ${active ? "active" : ""}`}
        type="button"
        onClick={() => {
          navigate(to);
          closeMobile();
        }}
      >
        <span className="aNavIco">
          <Icon size={18} />
        </span>
        <span className="aNavLabel">{label}</span>
      </button>
    );
  };

  // ✅ one burger for both mobile + desktop
  const handleBurger = () => {
    if (window.innerWidth <= 980) setMobileOpen(true);
    else setCollapsed((v) => !v);
  };

  const pageTitle =
    (location.pathname.includes("dashboard") && "Dashboard") ||
    (location.pathname.includes("residents") && "Residents Management") ||
    (location.pathname.includes("distribution") && "Distribution") ||
    (location.pathname.includes("inventory") && "Inventory") ||
    (location.pathname.includes("reports") && "Reports & Analytics") ||
    (location.pathname.includes("announcements") && "Announcements") ||
    (location.pathname.includes("settings") && "Settings") ||
    "Admin";

  return (
    <div className="adminPage">
      {/* mobile backdrop */}
      <div
        className={`adminBackdrop ${mobileOpen ? "show" : ""}`}
        onClick={closeMobile}
        role="button"
        tabIndex={0}
        aria-label="Close menu"
      />

      {/* SIDEBAR */}
      <aside
        className={`adminSide ${collapsed ? "collapsed" : ""} ${
          mobileOpen ? "mobileOpen" : ""
        }`}
      >
        <div className="adminBrand">
          <div className="dashSeal" />
          <div className="adminBrandText">
            <div className="adminBrandTop">
              <span className="adminBrandName">E-Relief</span>
              <span className="adminBrandTag">Admin</span>
            </div>
            <div className="adminBrandSub">Barangay Cabitoonan</div>
          </div>

          <button
            className="adminCloseMobile"
            type="button"
            onClick={closeMobile}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="adminNav">
          <NavItem label="Dashboard" Icon={LayoutDashboard} to="/admin/dashboard" />
          <NavItem label="Residents Management" Icon={Users} to="/admin/residents" />
          <NavItem label="Distribution" Icon={PackageCheck} to="/admin/distribution" />
          <NavItem label="Inventory" Icon={Boxes} to="/admin/inventory" />
          <NavItem label="Reports & Analytics" Icon={LineChart} to="/admin/reports" />
          <NavItem label="Announcements" Icon={Megaphone} to="/admin/announcements" />
        </nav>

        <div className="adminSideBottom">
          <div className="adminUserCard">
            <div className="adminAvatar">
              {admin.name?.[0]?.toUpperCase() || "A"}
            </div>
            <div className="adminUserMeta">
              <div className="adminUserName">{admin.name}</div>
              <div className="adminUserSub">{admin.role}</div>
            </div>
          </div>

          <button
            className="adminLogout"
            type="button"
            onClick={() => navigate("/admin/login")}
          >
            <span className="aNavIco">
              <LogOut size={18} />
            </span>
            <span className="aNavLabel">Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <div className="adminMain">
        <header className="adminTop">
          <div className="adminTopLeft">
            {/* ✅ ONLY ONE BURGER */}
            <button
              className="adminBurger"
              type="button"
              onClick={handleBurger}
              aria-label="Toggle menu"
              title="Toggle menu"
            >
              <Menu size={18} />
            </button>

            <div className="adminTopTitle">{pageTitle}</div>
          </div>
        </header>

        <div className="adminContent">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
