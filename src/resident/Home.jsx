import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles.css";

// ✅ use your real logo (same as login/admin)
import logo from "../assets/images/logo.jpg";

export default function Home() {
  const navigate = useNavigate();

  const goTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    // If you still want scroll-active nav later, keep this.
    // Right now, home header is only Login/Register like your screenshot.
  }, []);

  return (
    <div className="page homePage">
      {/* NAVBAR */}
      <header className="navWrap">
        <div className="navInner">
          {/* BRAND */}
          <div
            className="brand"
            role="button"
            tabIndex={0}
            onClick={() => goTo("top")}
            onKeyDown={(e) => e.key === "Enter" && goTo("top")}
          >
            {/* ✅ logo image instead of empty div */}
            <img className="brandLogoImg" src={logo} alt="Barangay Logo" />
            <div className="brandText">
              <div className="brandName">
                <span className="brandOrange">E-Relief</span>
              </div>
              <div className="brandSub">Barangay Cabitoonan</div>
            </div>
          </div>

          {/* ✅ RIGHT ACTIONS like your screenshot */}
          <div className="navActions">
            <button className="navLoginLink" onClick={() => navigate("/login")}>
              Login
            </button>

            <button className="navRegisterBtn" onClick={() => navigate("/register")}>
              Register
            </button>
          </div>
        </div>
      </header>

      {/* HERO */}
      <main id="top" className="heroWrap">
        <div className="heroInner">
          <div className="heroLeft">
            <div className="pill">Digitizing Relief Distribution in Barangay Cabitoonan</div>

            <h1 className="heroTitle">
              <span className="tOrange">E-Relief</span>
              <br />
              Distribution
              <br />
              System for
              <br />
              <span className="tGreen">Communities</span>
            </h1>

            <p className="heroDesc">
              Empowering Barangay Cabitoonan with modern digital tools for efficient relief distribution,
              transparent operations, and enhanced community services.
            </p>

            <div className="heroActions">
  <button className="btnOrange" onClick={() => navigate("/register")}>
    Get Started
  </button>

  <button className="howLink" onClick={() => goTo("how")}>
    How it works?
  </button>
</div>

          </div>

          <div className="heroRight">
            <div className="heroImageCard">
              <div className="heroImage" />
            </div>
          </div>
        </div>
      </main>

      {/* keep sections if you plan to add later */}
      <section id="features" className="spacerSection" />
      <section id="how" className="spacerSection" />
      <section id="about" className="spacerSection" />
    </div>
  );
}
