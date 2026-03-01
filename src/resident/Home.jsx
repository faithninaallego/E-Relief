import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles.css";
import logo from "../assets/images/logo.jpg";
import { UserPlus, BellRing, PackageCheck, ClipboardList } from "lucide-react";

const STEPS = [
  {
    number: "01",
    Icon: UserPlus,
    title: "Register Your Account",
    short: "Sign up as a community resident.",
    explanation:
      "Create your personal account by providing your name, address, and barangay details. Once registered, your information will be verified by the community admin. This ensures that only legitimate residents can access relief distributions. Registration is free and only takes a few minutes.",
  },
  {
    number: "02",
    Icon: BellRing,
    title: "Get Notified",
    short: "Receive real-time announcements.",
    explanation:
      "Once your account is active, you'll receive announcements directly through the app whenever a new relief distribution is scheduled. You'll see the date, time, location, and what goods are being distributed — so you can plan ahead and never miss a distribution event.",
  },
  {
    number: "03",
    Icon: PackageCheck,
    title: "Claim Your Relief",
    short: "Show up and claim your goods digitally.",
    explanation:
      "On distribution day, head to the designated location. The staff will verify your identity through the system and mark your claim digitally — no more paper lists or manual checking. This makes the process faster, more accurate, and transparent for everyone involved.",
  },
  {
    number: "04",
    Icon: ClipboardList,
    title: "Track Your History",
    short: "View your past claims anytime.",
    explanation:
      "After each distribution, your claim is recorded in the system. You can log in anytime to view your relief history, check your status, and see upcoming schedules. This gives you full visibility into what you've received and what's coming next.",
  },
];

export default function Home() {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(null);

  const goTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const toggleStep = (index) => {
    setActiveStep((prev) => (prev === index ? null : index));
  };

  return (
    <div className="page homePage">

      {/* ── NAVBAR ── */}
      <header className="navWrap">
        <div className="navInner">
          <div
            className="brand"
            role="button"
            tabIndex={0}
            onClick={() => goTo("top")}
            onKeyDown={(e) => e.key === "Enter" && goTo("top")}
          >
            <img className="brandLogoImg" src={logo} alt="Community Logo" />
            <div className="brandText">
              <div className="brandName">
                <span className="brandOrange">E-Relief</span>
              </div>
              <div className="brandSub">Relief Distribution System</div>
            </div>
          </div>

          <div className="navActions">
            <button className="navLoginLink" onClick={() => navigate("/login")}>Login</button>
            <button className="navRegisterBtn" onClick={() => navigate("/register")}>Register</button>
          </div>
        </div>
      </header>

      {/* ── HERO ── */}
      <main id="top" className="heroWrap">
        <div className="heroInner">
          <div className="heroLeft">
            <div className="pill">Digitizing Relief Distribution for Your Community</div>

            <h1 className="heroTitle">
              <span className="tOrange">E-Relief</span>
              <br />Distribution
              <br />System for
              <br /><span className="tGreen">Communities</span>
            </h1>

            <p className="heroDesc">
              Empower your barangay or municipality with modern digital tools for efficient relief distribution,
              transparent operations, and enhanced community services.
            </p>

            <div className="heroActions">
              <button className="btnOrange" onClick={() => navigate("/register")}>Get Started</button>
              <button className="howLink" onClick={() => goTo("how")}>How it works?</button>
            </div>
          </div>

          <div className="heroRight">
            <div className="heroImageCard">
              <div className="heroImage" />
            </div>
          </div>
        </div>
      </main>

      {/* ── HOW IT WORKS ── */}
      <section id="how" className="howSection">
        <div className="howInner">

          {/* Header */}
          <div className="howHeader">
            <span className="howPill">Simple Process</span>
            <h2 className="howTitle">How It Works</h2>
            <p className="howSubtitle">
              Getting your relief goods has never been easier. Click each step to learn more.
            </p>
          </div>

          {/* Horizontal cards */}
          <div className="howCards">
            {STEPS.map((step, i) => {
              const isOpen = activeStep === i;
              const { Icon } = step;
              return (
                <div
                  key={i}
                  className={`howCard ${isOpen ? "howCardOpen" : ""}`}
                  onClick={() => toggleStep(i)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && toggleStep(i)}
                  aria-expanded={isOpen}
                >
                  <div className="howCardNum">{step.number}</div>
                  <div className="howCardIconWrap">
                    <Icon size={28} strokeWidth={1.8} color="#f97316" />
                  </div>
                  <div className="howCardTitle">{step.title}</div>
                  <div className="howCardShort">{step.short}</div>
                  <div className="howCardDivider" />
                  <div className={`howCardExplain ${isOpen ? "howCardExplainOpen" : ""}`}>
                    <p>{step.explanation}</p>
                  </div>
                  <div className="howCardHint">
                    {isOpen ? "Click to collapse ▴" : "Click to learn more ▾"}
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      <section id="features" className="spacerSection" />
      <section id="about" className="spacerSection" />
    </div>
  );
}