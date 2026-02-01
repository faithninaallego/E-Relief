import { useNavigate } from "react-router-dom";
import { useState } from "react";
import "../styles.css";

// logo
import logo from "../assets/images/logo.jpg";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);

  return (
    <div className="loginMock adminLoginMock">
      <div className="loginMockCard adminLoginCard">

        {/* LEFT IMAGE */}
        <div className="loginMockLeft adminLoginLeft">
          <div className="loginMockOverlay" />

          <div className="loginMockBrand">
            <img src={logo} className="loginMockLogo" alt="Barangay Logo" />

            <div className="loginMockBrandName">E-Relief</div>
            <div className="loginMockBrandSub">Barangay Cabitoonan</div>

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

          <form
            className="loginMockForm adminLoginForm"
            onSubmit={(e) => {
              e.preventDefault();

              if (!username.trim()) return alert("Enter username or email.");
              if (!password.trim()) return alert("Enter password.");

              navigate("/admin/dashboard");
            }}
          >
            {/* username */}
            <label className="loginMockField">
              <span className="loginMockLabel">
                Username or Email <span className="req">*</span>
              </span>

              <input
                className="loginMockInput"
                placeholder="admin@cabitoonan.gov.ph"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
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

              <button type="button" className="loginMockForgot">
                Forgot Password?
              </button>
            </div>

            {/* button */}
            <button type="submit" className="loginMockBtn adminLoginBtn">
              Log in
            </button>
          </form>

          <div className="loginMockAdmin">
            Need Assistance?
            <button className="loginMockAdminLink">Contact IT Contact</button>
          </div>

        </div>
      </div>
    </div>
  );
}
