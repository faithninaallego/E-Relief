import { useNavigate } from "react-router-dom";
import { useState } from "react";
import "../styles.css";

// logo
import logo from "../assets/images/logo.jpg";

// ✅ Firebase Auth + Firestore role check
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [username, setUsername] = useState(""); // email
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();

    const email = username.trim();
    const pw = password;

    if (!email) return alert("Enter username or email.");
    if (!pw) return alert("Enter password.");

    try {
      setLoading(true);

      // ✅ Login using Firebase Auth
      const cred = await signInWithEmailAndPassword(auth, email, pw);
      const uid = cred.user.uid;

      // ✅ Must exist in Firestore admins collection
      const adminSnap = await getDoc(doc(db, "admins", uid));

      if (!adminSnap.exists() || adminSnap.data()?.role !== "admin") {
        alert("Access denied. This account is not an admin.");
        setLoading(false);
        return;
      }

      // ✅ Save session
      if (remember) localStorage.setItem("admin_uid", uid);
      else sessionStorage.setItem("admin_uid", uid);

      navigate("/admin/dashboard");
    } catch (err) {
      console.error(err);
      const msg = err?.message || "";

      if (msg.includes("auth/invalid-credential")) alert("Invalid email or password.");
      else if (msg.includes("auth/user-not-found")) alert("Admin account not found.");
      else if (msg.includes("auth/invalid-email")) alert("Invalid email format.");
      else alert("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="loginMock adminLoginMock">
      <div className="loginMockCard adminLoginCard">
        {/* LEFT IMAGE */}
        <div className="loginMockLeft adminLoginLeft">
          <div className="loginMockOverlay" />

          <div className="loginMockBrand">
            <img src={logo} className="loginMockLogo" alt="Community Logo" />

            <div className="loginMockBrandName">E-Relief</div>
            <div className="loginMockBrandSub">Community Administration</div>

            <div className="adminPill">
              <span className="adminPillDot" />
              Admin Portal
            </div>
          </div>
        </div>

        {/* RIGHT FORM */}
        <div className="loginMockRight adminLoginRight">
          {/* back */}
          <button
            className="loginMockBack"
            type="button"
            onClick={() => navigate("/")}
          >
            ←
          </button>

          <h1 className="loginMockTitle">Admin Login</h1>

          <div className="adminSubtitle">
            Enter your credentials to access the admin dashboard
          </div>

          <form className="loginMockForm adminLoginForm" onSubmit={submit}>
            {/* username */}
            <label className="loginMockField">
              <span className="loginMockLabel">
                Username or Email <span className="req">*</span>
              </span>

              <input
                className="loginMockInput"
                placeholder="admin@community.gov.ph"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
              />
            </label>

            {/* password */}
            <label className="loginMockField">
              <span className="loginMockLabel">
                Password <span className="req">*</span>
              </span>

              <input
                type="password"
                className="loginMockInput"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={remember ? "current-password" : "off"}
              />
            </label>

            {/* remember + forgot */}
            <div className="loginMockRow">
              <label className="loginMockRemember">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={() => setRemember((v) => !v)}
                />
                Remember me
              </label>

              <button
                type="button"
                className="loginMockForgot"
                onClick={() => alert("Please contact IT Support.")}
              >
                Forgot Password?
              </button>
            </div>

            {/* button */}
            <button
              type="submit"
              className="loginMockBtn adminLoginBtn"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>

          <div className="loginMockAdmin">
            Need Assistance?
            <button
              type="button"
              className="loginMockAdminLink"
              onClick={() => alert("Contact IT Support")}
            >
              Contact IT Support
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}