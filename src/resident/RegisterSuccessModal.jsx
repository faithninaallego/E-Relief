import { useNavigate } from "react-router-dom";
import logo from "../assets/images/logo.jpg";

export default function RegisterSuccessModal({ reference, password, onClose }) {
  const navigate = useNavigate();

  return (
    <div className="successOverlay" role="dialog" aria-modal="true">
      <div className="successCard">
        {/* Header */}
        <div className="successHeader">
          <div className="successTitle">
            E-<span>Relief</span> Registration
          </div>
          <div className="successSub">Community Relief System</div>   {/* changed */}
        </div>

        {/* Green success box */}
        <div className="successBox">
          <div className="successOk">✅ Registration Submitted Successfully!</div>

          <p className="successText">
            Your application has been submitted and is now pending verification by community staff.   {/* changed */}
            Please save your reference number to track your application status.
          </p>

          <div className="successRefCard">
            <div className="successRefLabel">Your Reference Number:</div>
            <div className="successRefValue">{reference}</div>
            <div className="successPwd">Password: <b>{password}</b></div>
          </div>

          <div className="successImportant">
            <b>Important:</b> Save your reference number and password. You’ll need them to log in and track your application.
          </div>
        </div>

        {/* Actions */}
        <button
          className="successBtn"
          type="button"
          onClick={() => {
            if (onClose) onClose();
            navigate("/login");
          }}
        >
          Proceed to Login
        </button>

        <div className="successFooterNote">
          You will be redirected to the login page to access your dashboard.
        </div>

        {/* optional close */}
        <button className="successClose" type="button" onClick={onClose} aria-label="Close">
          ✕
        </button>
      </div>
    </div>
  );
}