import { useState } from "react";

export default function RegisterStep1({ value, onChange, onNext, onBack }) {
  const [showPin, setShowPin] = useState(false);
  const [showPin2, setShowPin2] = useState(false);

  const updateField = (key, val) => {
    onChange({ [key]: val });
  };

  const handleNext = (e) => {
    e.preventDefault();

    const firstName = (value.firstName || "").trim();
    const middleName = (value.middleName || "").trim();
    const lastName = (value.lastName || "").trim();

    const pin = (value.pin || "").trim();
    const pinConfirm = (value.pinConfirm || "").trim();

    if (!firstName) return alert("Please enter First Name.");
    if (!middleName) return alert("Please enter Middle Name.");
    if (!lastName) return alert("Please enter Last Name.");
    if (!value.civilStatus) return alert("Please select Civil Status.");
    if (!value.birthdate) return alert("Please select Birthdate.");
    if (!value.age) return alert("Please enter Age.");
    if (!value.contact) return alert("Please enter Contact Number.");
    if (!value.gender) return alert("Please select Gender.");
    if (!value.communityId) return alert("Please select your Barangay/Community.");

    // ✅ PIN validation (4 digits)
    if (!pin) return alert("Please create a 4-digit PIN.");
    if (!/^\d{4}$/.test(pin)) return alert("PIN must be exactly 4 digits.");
    if (!pinConfirm) return alert("Please confirm your PIN.");
    if (pin !== pinConfirm) return alert("PIN and Confirm PIN do not match.");

    // Save trimmed values back
    onChange({
      firstName,
      middleName,
      lastName,
      pin,
      pinConfirm,
    });

    onNext();
  };

  return (
    <form onSubmit={handleNext}>
      {/* Personal Information header */}
      <div className="regInfoHead">
        <p className="regInfoTitle">Personal Information</p>
        <div className="regInfoLine" />
      </div>

      <div className="reg2Grid">
        <div className="reg2Field">
          <label className="reg2Label">First Name*</label>
          <input
            className="reg2Control"
            value={value.firstName || ""}
            onChange={(e) => updateField("firstName", e.target.value)}
          />
        </div>

        <div className="reg2Field">
          <label className="reg2Label">Middle Name*</label>
          <input
            className="reg2Control"
            value={value.middleName || ""}
            onChange={(e) => updateField("middleName", e.target.value)}
          />
        </div>

        <div className="reg2Field">
          <label className="reg2Label">Last Name*</label>
          <input
            className="reg2Control"
            value={value.lastName || ""}
            onChange={(e) => updateField("lastName", e.target.value)}
          />
        </div>

        <div className="reg2Field">
          <label className="reg2Label">Civil Status*</label>
          <select
            className="reg2Control"
            value={value.civilStatus || ""}
            onChange={(e) => updateField("civilStatus", e.target.value)}
          >
            <option value="">Select...</option>
            <option value="Single">Single</option>
            <option value="Married">Married</option>
            <option value="Widowed">Widowed</option>
            <option value="Separated">Separated</option>
          </select>
        </div>

        <div className="reg2Field">
          <label className="reg2Label">Birthdate*</label>
          <input
            className="reg2Control"
            type="date"
            value={value.birthdate || ""}
            onChange={(e) => updateField("birthdate", e.target.value)}
          />
        </div>

        <div className="reg2Field">
          <label className="reg2Label">Age*</label>
          <input
            className="reg2Control"
            type="number"
            min="1"
            value={value.age || ""}
            onChange={(e) => updateField("age", e.target.value)}
          />
        </div>

        <div className="reg2Field">
          <label className="reg2Label">Contact Number*</label>
          <input
            className="reg2Control"
            placeholder="09xxxxxxxxx"
            value={value.contact || ""}
            onChange={(e) => updateField("contact", e.target.value)}
          />
        </div>

        <div className="reg2Field">
          <label className="reg2Label">Gender*</label>
          <select
            className="reg2Control"
            value={value.gender || ""}
            onChange={(e) => updateField("gender", e.target.value)}
          >
            <option value="">Select...</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Barangay / Community */}
        <div className="reg2Field span2">
          <label className="reg2Label">Barangay / Community*</label>
          <select
            className="reg2Control"
            value={value.communityId || ""}
            onChange={(e) => updateField("communityId", e.target.value)}
          >
            <option value="">Select your barangay</option>
            <option value="1">Barangay San Isidro</option>
            <option value="2">Barangay Mabuhay</option>
            <option value="3">Barangay Cabitoonan</option>
          </select>
        </div>

        {/* ✅ PIN */}
        <div className="reg2Field span2">
          <label className="reg2Label">Create 4-digit PIN*</label>
          <div className="regPwRow">
            <input
              className="reg2Control"
              inputMode="numeric"
              maxLength={4}
              type={showPin ? "text" : "password"}
              value={value.pin || ""}
              onChange={(e) =>
                updateField("pin", e.target.value.replace(/\D/g, "").slice(0, 4))
              }
              placeholder="****"
            />
            <button
              type="button"
              className="regShowBtn"
              onClick={() => setShowPin((s) => !s)}
            >
              {showPin ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        <div className="reg2Field span2">
          <label className="reg2Label">Confirm PIN*</label>
          <div className="regPwRow">
            <input
              className="reg2Control"
              inputMode="numeric"
              maxLength={4}
              type={showPin2 ? "text" : "password"}
              value={value.pinConfirm || ""}
              onChange={(e) =>
                updateField("pinConfirm", e.target.value.replace(/\D/g, "").slice(0, 4))
              }
              placeholder="****"
            />
            <button
              type="button"
              className="regShowBtn"
              onClick={() => setShowPin2((s) => !s)}
            >
              {showPin2 ? "Hide" : "Show"}
            </button>
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div className="reg2Actions">
        <button type="button" className="reg2BtnGhost" onClick={onBack}>
          Back
        </button>

        <button type="submit" className="reg2BtnPrimary">
          Continue
        </button>
      </div>
    </form>
  );
}