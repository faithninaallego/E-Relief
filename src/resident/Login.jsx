import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import "../styles.css";

import logo from "../assets/images/logo.jpg";
import bg from "../assets/images/relief.jpg";

export default function Login() {
  const navigate = useNavigate();

  const [reference, setReference] = useState("");
  const [pin, setPin] = useState("");
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();

    const ref = reference.trim().toUpperCase();
    const enteredPin = pin.trim();

    if (!ref) return alert("Enter your Reference Number.");
    if (!/^\d{4}$/.test(enteredPin)) return alert("Enter your 4-digit PIN.");

    try {
      setLoading(true);

      // 🔎 Find resident by reference (Doc ID = reference)
      const residentRef = doc(db, "residents", ref);
      const snap = await getDoc(residentRef);

      if (!snap.exists()) {
        alert("Reference number not found.");
        return;
      }

      const resident = snap.data();

      // 🔐 Check PIN
      if (String(resident.pin) !== enteredPin) {
        alert("Incorrect PIN.");
        return;
      }

      // 🚦 Status rules:
      // ❌ Rejected users cannot proceed
      const status = String(resident.status || "").toLowerCase();
      if (status === "rejected") {
        alert("Your application was rejected. Please contact your barangay.");
        return;
      }

      // ✅ Pending OR Approved can login (monitor status in dashboard)

      // ✅ Save session
      if (remember) {
        localStorage.setItem("residentRef", ref);
      } else {
        sessionStorage.setItem("residentRef", ref);
      }

      // (Optional but useful) store status too
      sessionStorage.setItem("residentStatus", status);

      navigate("/dashboard");
    } catch (error) {
      console.error(error);
      alert("Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="loginMock">
      <div className="loginMockCard">
        {/* LEFT IMAGE */}
        <div className="loginMockLeft" style={{ backgroundImage: `url(${bg})` }}>
          <div className="loginMockOverlay" />
          <div className="loginMockBrand">
            <img src={logo} alt="Logo" className="loginMockLogo" />
            <div className="loginMockBrandName">E-Relief</div>
            <div className="loginMockBrandSub">Community Relief System</div>
          </div>
        </div>

        {/* RIGHT FORM */}
        <div className="loginMockRight">
          <button type="button" className="loginMockBack" onClick={() => navigate("/")}>
            ←
          </button>

          <h1 className="loginMockTitle">Login</h1>

          <div className="loginMockHint">
            Don’t Have an account?{" "}
            <button type="button" className="loginMockLink" onClick={() => navigate("/register")}>
              Register Now
            </button>
          </div>

          <form className="loginMockForm" onSubmit={submit}>
            <label className="loginMockField">
              <span className="loginMockLabel">Reference Number*</span>
              <input
                className="loginMockInput"
                value={reference}
                onChange={(e) => setReference(e.target.value.toUpperCase())}
                autoComplete="off"
              />
            </label>

            <label className="loginMockField">
              <span className="loginMockLabel">4-digit PIN*</span>
              <input
                type="password"
                className="loginMockInput"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                autoComplete="off"
              />
            </label>

            <div className="loginMockRow">
              <label className="loginMockRemember">
                <input type="checkbox" checked={remember} onChange={() => setRemember((v) => !v)} />
                Remember me
              </label>
            </div>

            <button type="submit" className="loginMockBtn" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>

            <div className="loginMockAdmin">
              <span>Are you an admin?</span>
              <button type="button" className="loginMockAdminLink" onClick={() => navigate("/admin/login")}>
                Admin Login
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}