import { useNavigate } from "react-router-dom";
import { useState } from "react";
import "../styles.css";

// change path if needed
import logo from "../assets/images/logo.jpg";
import bg from "../assets/images/relief.jpg";

export default function Login() {
  const navigate = useNavigate();

  const [reference, setReference] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (!reference.trim()) return alert("Enter your Reference Number.");
    if (!password.trim()) return alert("Enter your Password.");
    navigate("/dashboard");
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
            <div className="loginMockBrandSub">Barangay Cabitoonan</div>
          </div>
        </div>

        {/* RIGHT FORM */}
        <div className="loginMockRight">
          <button
            type="button"
            className="loginMockBack"
            onClick={() => navigate("/")}
            aria-label="Back"
            title="Back"
          >
            ←
          </button>

          <h1 className="loginMockTitle">Login</h1>

          <div className="loginMockHint">
            Don’t Have an account?{" "}
            <button
              type="button"
              className="loginMockLink"
              onClick={() => navigate("/register")}
            >
              Register Now
            </button>
          </div>

          <form className="loginMockForm" onSubmit={submit}>
            <label className="loginMockField">
              <span className="loginMockLabel">Reference Number*</span>
              <input
                className="loginMockInput"
                placeholder=""
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                autoComplete="off"
              />
            </label>

            <label className="loginMockField">
              <span className="loginMockLabel">Password*</span>
              <input
                type="password"
                className="loginMockInput"
                placeholder=""
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={remember ? "current-password" : "off"}
              />
            </label>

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

            <button type="submit" className="loginMockBtn">
              Login
            </button>

            <div className="loginMockAdmin">
              <span>Are you an admin?</span>
              <button
                type="button"
                className="loginMockAdminLink"
                onClick={() => navigate("/admin/login")}
              >
                Admin Login
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
