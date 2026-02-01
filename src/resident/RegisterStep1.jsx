import { useState } from "react";

export default function RegisterStep1({ value, onChange, onNext, onBack }) {
  const [showPw, setShowPw] = useState(false);

  const updateField = (key, val) => {
    onChange({ [key]: val });
  };

  const handleNext = (e) => {
    e.preventDefault();

    // ✅ basic validation (optional)
    if (!value.firstName) return alert("Please enter First Name.");
    if (!value.middleName) return alert("Please enter Middle Name.");
    if (!value.lastName) return alert("Please enter Last Name.");
    if (!value.civilStatus) return alert("Please select Civil Status.");
    if (!value.birthdate) return alert("Please select Birthdate.");
    if (!value.age) return alert("Please enter Age.");
    if (!value.contact) return alert("Please enter Contact Number.");
    if (!value.gender) return alert("Please select Gender.");
    if (!value.email) return alert("Please enter Email Address.");
    if (!value.password) return alert("Please enter Password.");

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
            <option>Single</option>
            <option>Married</option>
            <option>Widowed</option>
            <option>Separated</option>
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
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </select>
        </div>

        <div className="reg2Field span2">
          <label className="reg2Label">Email Address*</label>
          <input
            className="reg2Control"
            type="email"
            value={value.email || ""}
            onChange={(e) => updateField("email", e.target.value)}
          />
        </div>

        <div className="reg2Field span2">
          <label className="reg2Label">Password*</label>

          <div className="regPwRow">
            <input
              className="reg2Control"
              type={showPw ? "text" : "password"}
              value={value.password || ""}
              onChange={(e) => updateField("password", e.target.value)}
            />

            <button
              type="button"
              className="regShowBtn"
              onClick={() => setShowPw((s) => !s)}
            >
              {showPw ? "Hide" : "Show"}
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
