import RegisterStep1 from "./RegisterStep1";
import RegisterStep2 from "./RegisterStep2";
import RegisterSuccessModal from "./RegisterSuccessModal";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

// Firestore only (no Firebase Auth for residents)
import { doc, setDoc, serverTimestamp, runTransaction } from "firebase/firestore";
import { db } from "../firebase";

const DEFAULT_DATA = {
  // Step 1
  firstName: "",
  middleName: "",
  lastName: "",
  civilStatus: "",
  birthdate: "",
  age: "",
  contact: "",
  gender: "",
  communityId: "",

  // ✅ PIN login (no email)
  pin: "",
  pinConfirm: "",

  // Step 2
  purok: "",
  houseNumber: "",
  municipality: "",
  zipCode: "",
  householdMembers: "",
  headOfFamily: "",
  children017: "",
  seniorCount: "",
  pwdCount: "",
  idType: "",
  idNumber: "",
  consent: false,
};

// Optional: short code per barangay
const COMMUNITY_CODE = {
  "1": "SAN",
  "2": "MAB",
  "3": "CAB",
};

export default function Register() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [data, setData] = useState(DEFAULT_DATA);

  const [successOpen, setSuccessOpen] = useState(false);
  const [successRef, setSuccessRef] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const update = (values) => setData((prev) => ({ ...prev, ...values }));
  const goNext = () => setStep(2);
  const goBack = () => setStep(1);

  // ✅ Generates auto-increment reference like ER-MAB-000001
  const generateReference = async (communityId) => {
    const counterRef = doc(db, "counters", "references");

    const nextNumber = await runTransaction(db, async (tx) => {
      const snap = await tx.get(counterRef);

      if (!snap.exists()) {
        tx.set(counterRef, { residentSeq: 1 }, { merge: true });
        return 1;
      }

      const current = snap.data().residentSeq || 0;
      const next = current + 1;
      tx.set(counterRef, { residentSeq: next }, { merge: true });
      return next;
    });

    const code = COMMUNITY_CODE[communityId] || "GEN";
    const padded = String(nextNumber).padStart(6, "0");
    return `ER-${code}-${padded}`;
  };

  const handleFinish = async () => {
    if (loading) return;

    setError("");
    setLoading(true);

    try {
      // Clean inputs
      const firstName = (data.firstName || "").trim();
      const middleName = (data.middleName || "").trim();
      const lastName = (data.lastName || "").trim();

      const pin = (data.pin || "").trim();
      const pinConfirm = (data.pinConfirm || "").trim();

      if (!data.communityId) throw new Error("Please select your Barangay/Community.");

      // PIN checks (already validated in Step1, but we keep safety here)
      if (!/^\d{4}$/.test(pin)) throw new Error("PIN must be exactly 4 digits.");
      if (pin !== pinConfirm) throw new Error("PIN and Confirm PIN do not match.");

      // Consent check (Step2 also validates)
      if (!data.consent) throw new Error("Please tick the consent checkbox.");

      // 1) Generate reference
      const reference = await generateReference(data.communityId);

      // 2) Save to Firestore (reference as doc ID)
      await setDoc(doc(db, "residents", reference), {
        reference,
        status: "pending", // barangay will approve/reject
        pin, // ⚠️ For now plain. Later we hash.
        profile: {
          // Step 1
          firstName,
          middleName,
          lastName,
          civilStatus: data.civilStatus,
          birthdate: data.birthdate,
          age: Number(data.age) || 0,
          contact: data.contact,
          gender: data.gender,
          communityId: data.communityId,

          // Step 2
          purok: data.purok,
          houseNumber: data.houseNumber,
          municipality: data.municipality,
          zipCode: data.zipCode,
          householdMembers: Number(data.householdMembers) || 0,
          headOfFamily: data.headOfFamily,
          children017: Number(data.children017) || 0,
          seniorCount: Number(data.seniorCount) || 0,
          pwdCount: Number(data.pwdCount) || 0,
          idType: data.idType,
          idNumber: data.idNumber,
          consent: !!data.consent,
        },
        createdAt: serverTimestamp(),
      });

      // 3) Success modal
      setSuccessRef(reference);
      setSuccessOpen(true);
    } catch (err) {
      setError(err?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleCloseSuccess = () => {
    setSuccessOpen(false);
    setData(DEFAULT_DATA);
    setStep(1);
    navigate("/login"); // resident will login using reference + PIN
  };

  return (
    <div className="regPage">
      <div className="regCard">
        {/* LEFT */}
        <div className="regLeft">
          <div className="regLeftOverlay">
            <div>
              <div className="regBrandLogo" />
              <div className="regBrandName brandOrange">E-Relief</div>
              <div className="regBrandSub">Community Relief System</div>
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="regRight">
          <h1 className="regTitle">Register Now</h1>

          <div className="regLoginHint">
            Already Registered?{" "}
            <span className="regLoginLink" onClick={() => navigate("/login")} style={{ cursor: "pointer" }}>
              Login
            </span>
          </div>

          {error && <div className="regError">{error}</div>}
          {loading && <div className="regLoading">Submitting your registration...</div>}

          <div className="regProgressWrap">
            <div className="regProgressTrack">
              <div className="regProgressFill" style={{ width: step === 1 ? "50%" : "100%" }} />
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
              onFinish={handleFinish}
              loading={loading}
            />
          )}

          <div className="regHelp">
            Need Assistance?{" "}
            <span className="regHelpLink" onClick={() => alert("Contact your barangay office")}>
              Contact Barangay Office
            </span>
          </div>

          <div className="regSecure">🔒 Your data is secured and protected</div>
        </div>
      </div>

      {successOpen && (
        <RegisterSuccessModal
          reference={successRef}
          onClose={handleCloseSuccess}
        />
      )}
    </div>
  );
}