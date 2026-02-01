import RegisterStep1 from "./RegisterStep1";
import RegisterStep2 from "./RegisterStep2";
import RegisterSuccessModal from "./RegisterSuccessModal";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [data, setData] = useState({});

  const [successOpen, setSuccessOpen] = useState(false);
  const [successRef, setSuccessRef] = useState("");
  const [successPw, setSuccessPw] = useState("");

  const update = (values) => setData({ ...data, ...values });
  const goNext = () => setStep(2);
  const goBack = () => setStep(1);

  const openSuccess = (ref) => {
    setSuccessRef(ref);
    setSuccessPw(data.password || "");
    setSuccessOpen(true);
  };

  return (
    <div className="regPage">
      <div className="regCard">

        {/* LEFT IMAGE */}
        <div className="regLeft">
          <div className="regLeftOverlay">
            <div>
              <div className="regBrandLogo" />
              <div className="regBrandName brandOrange">E-Relief</div>
              <div className="regBrandSub">Barangay Cabitoonan</div>
            </div>
          </div>
        </div>

        {/* RIGHT FORM */}
        <div className="regRight">
          <h1 className="regTitle">Register Now</h1>

          <div className="regLoginHint">
            Already Registered?{" "}
            <span className="regLoginLink" onClick={() => navigate("/login")} style={{ cursor: "pointer" }}>
              Login
            </span>
          </div>

          <div className="regProgressWrap">
            <div className="regProgressTrack">
              <div
                className="regProgressFill"
                style={{ width: step === 1 ? "50%" : "100%" }}
              />
            </div>
          </div>

          {step === 1 && (
            <RegisterStep1
              value={data}
              onChange={update}
              onNext={goNext}
              onBack={() => navigate("/")}
            />
          )}

          {step === 2 && (
            <RegisterStep2
              value={data}
              onChange={update}
              onBack={goBack}
              onFinish={openSuccess}
            />
          )}

          <div className="regHelp">
            Need Assistance?{" "}
            <span
              className="regHelpLink"
              onClick={() => alert("Contact Barangay Office")}
            >
              Contact Barangay Office
            </span>
          </div>

          <div className="regSecure">🔒 Your data is secured and protected</div>
        </div>
      </div>

      {successOpen && (
        <RegisterSuccessModal
          reference={successRef}
          password={successPw}
          onClose={() => setSuccessOpen(false)}
        />
      )}
    </div>
  );
}
