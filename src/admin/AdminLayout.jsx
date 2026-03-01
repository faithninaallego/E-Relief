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
  LogOut,
  Menu,
  X,
} from "lucide-react";

// ✅ Move NavItem OUTSIDE the main component
const NavItem = ({ label, Icon, to, activePath, onClick }) => {
  const active = activePath === to;
  return (
    <button
      className={`aNavItem ${active ? "active" : ""}`}
      type="button"
      onClick={onClick}
    >
      <span className="aNavIco">
        <Icon size={18} />
      </span>
      <span className="aNavLabel">{label}</span>
    </button>
  );
};

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const admin = useMemo(
    () => ({
      name: "Admin User",
      email: "admin@community.gov.ph",
      role: "Community Staff",
    }),
    []
  );

  const closeMobile = () => setMobileOpen(false);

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
            <div className="adminBrandSub">Community Administration</div>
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
          <NavItem
            label="Dashboard"
            Icon={LayoutDashboard}
            to="/admin/dashboard"
            activePath={location.pathname}
            onClick={() => {
              navigate("/admin/dashboard");
              closeMobile();
            }}
          />
          <NavItem
            label="Residents Management"
            Icon={Users}
            to="/admin/residents"
            activePath={location.pathname}
            onClick={() => {
              navigate("/admin/residents");
              closeMobile();
            }}
          />
          <NavItem
            label="Distribution"
            Icon={PackageCheck}
            to="/admin/distribution"
            activePath={location.pathname}
            onClick={() => {
              navigate("/admin/distribution");
              closeMobile();
            }}
          />
          <NavItem
            label="Inventory"
            Icon={Boxes}
            to="/admin/inventory"
            activePath={location.pathname}
            onClick={() => {
              navigate("/admin/inventory");
              closeMobile();
            }}
          />
          <NavItem
            label="Reports & Analytics"
            Icon={LineChart}
            to="/admin/reports"
            activePath={location.pathname}
            onClick={() => {
              navigate("/admin/reports");
              closeMobile();
            }}
          />
          <NavItem
            label="Announcements"
            Icon={Megaphone}
            to="/admin/announcements"
            activePath={location.pathname}
            onClick={() => {
              navigate("/admin/announcements");
              closeMobile();
            }}
          />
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