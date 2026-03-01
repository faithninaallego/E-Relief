import { useState } from "react";

export default function RegisterStep2({ value, onChange, onBack, onFinish, loading }) {
  const updateField = (key, val) => {
    onChange({ [key]: val });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Basic validation
    if (!value.purok) return alert("Please enter Purok/Zone.");
    if (!value.municipality) return alert("Please enter Municipality.");
    if (!value.houseNumber) return alert("Please enter House Number.");
    if (!value.zipCode) return alert("Please enter Zip Code.");
    if (!value.householdMembers) return alert("Please enter Number of Household Members.");
    if (!value.headOfFamily) return alert("Please select Head of the Family.");
    if (!value.children017) return alert("Please enter Number of Children (0-17).");
    if (value.seniorCount === "" || value.seniorCount === null || value.seniorCount === undefined)
      return alert("Please select Number of Senior Citizens.");
    if (value.pwdCount === "" || value.pwdCount === null || value.pwdCount === undefined)
      return alert("Please select Number of PWDs.");
    if (!value.idType) return alert("Please select Valid ID Type.");
    if (!value.idNumber) return alert("Please enter ID Number.");
    if (!value.consent) return alert("Please tick the consent checkbox.");

    onFinish(); // ✅ triggers Firebase createUser + Firestore save from Register.jsx
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Header */}
      <div className="regInfoHead">
        <p className="regInfoTitle">Address & Household Information</p>
        <div className="regInfoLine" />
      </div>

      {/* Grid fields */}
      <div className="reg2Grid">
        <div className="reg2Field">
          <label className="reg2Label">Purok / Zone*</label>
          <input
            className="reg2Control"
            value={value.purok || ""}
            onChange={(e) => updateField("purok", e.target.value)}
          />
        </div>

        <div className="reg2Field">
          <label className="reg2Label">House Number*</label>
          <input
            className="reg2Control"
            value={value.houseNumber || ""}
            onChange={(e) => updateField("houseNumber", e.target.value)}
          />
        </div>

        <div className="reg2Field">
          <label className="reg2Label">Municipality*</label>
          <input
            className="reg2Control"
            value={value.municipality || ""}
            onChange={(e) => updateField("municipality", e.target.value)}
          />
        </div>

        <div className="reg2Field">
          <label className="reg2Label">Zip Code*</label>
          <input
            className="reg2Control"
            value={value.zipCode || ""}
            onChange={(e) => updateField("zipCode", e.target.value)}
          />
        </div>

        <div className="reg2Field">
          <label className="reg2Label">Number of Household Members*</label>
          <input
            className="reg2Control"
            type="number"
            min="1"
            value={value.householdMembers || ""}
            onChange={(e) => updateField("householdMembers", e.target.value)}
          />
        </div>

        <div className="reg2Field">
          <label className="reg2Label">Head of the Family?*</label>
          <select
            className="reg2Control"
            value={value.headOfFamily || ""}
            onChange={(e) => updateField("headOfFamily", e.target.value)}
          >
            <option value="">Select...</option>
            <option value="Yes">Yes</option>
            <option value="No">No</option>
          </select>
        </div>

        <div className="reg2Field">
          <label className="reg2Label">Number of Children (0–17)*</label>
          <input
            className="reg2Control"
            type="number"
            min="0"
            value={value.children017 || ""}
            onChange={(e) => updateField("children017", e.target.value)}
          />
        </div>

        <div className="reg2Field">
          <label className="reg2Label">Number of Senior Citizens*</label>
          <select
            className="reg2Control"
            value={value.seniorCount ?? ""}
            onChange={(e) => updateField("seniorCount", Number(e.target.value))}
          >
            <option value="">Select...</option>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>

        <div className="reg2Field">
          <label className="reg2Label">Number of PWDs*</label>
          <select
            className="reg2Control"
            value={value.pwdCount ?? ""}
            onChange={(e) => updateField("pwdCount", Number(e.target.value))}
          >
            <option value="">Select...</option>
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>

        <div className="reg2Field">
          <label className="reg2Label">Valid ID Type*</label>
          <select
            className="reg2Control"
            value={value.idType || ""}
            onChange={(e) => updateField("idType", e.target.value)}
          >
            <option value="">Select...</option>
            <option value="National ID">National ID</option>
            <option value="Driver's License">Driver&apos;s License</option>
            <option value="Voter's ID">Voter&apos;s ID</option>
            <option value="PhilHealth ID">PhilHealth ID</option>
            <option value="SSS ID">SSS ID</option>
            <option value="Postal ID">Postal ID</option>
          </select>
        </div>

        <div className="reg2Field span2">
          <label className="reg2Label">ID Number*</label>
          <input
            className="reg2Control"
            value={value.idNumber || ""}
            onChange={(e) => updateField("idNumber", e.target.value)}
            placeholder="xxxx-xxxx-xxxx"
          />
        </div>
      </div>

      {/* Consent checkbox */}
      <div
        style={{
          marginTop: "0.75rem",
          padding: "0.75rem",
          border: "1px solid #f3b3b3",
          background: "#fff5f5",
          borderRadius: "8px",
          display: "flex",
          gap: "0.5rem",
          alignItems: "center",
        }}
      >
        <input
          type="checkbox"
          checked={!!value.consent}
          onChange={(e) => updateField("consent", e.target.checked)}
        />
        <small>
          I certify that all information provided is true and correct. I consent to the processing of my personal data.
        </small>
      </div>

      {/* Buttons */}
      <div className="reg2Actions" style={{ marginTop: "1rem" }}>
        <button type="button" className="reg2BtnGhost" onClick={onBack} disabled={loading}>
          Back
        </button>

        <button type="submit" className="reg2BtnPrimary" disabled={loading}>
          {loading ? "Submitting..." : "Submit Registration"}
        </button>
      </div>
    </form>
  );
}