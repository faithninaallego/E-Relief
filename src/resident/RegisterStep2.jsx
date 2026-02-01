import { useState } from "react";

export default function RegisterStep2({ value, onChange, onFinish, onBack }) {
  const [showPw, setShowPw] = useState(false); // (not used yet, okay to keep)

  const updateField = (key, val) => {
    onChange({ [key]: val });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // ✅ simple validation (optional but helpful)
    if (!value.purokZone) return alert("Please enter Purok Zone.");
    if (!value.houseNumber) return alert("Please enter House Number.");
    if (!value.municipality) return alert("Please enter Municipality.");
    if (!value.zipCode) return alert("Please enter Zip Code.");
    if (!value.householdMembers) return alert("Please enter Household Members.");
    if (!value.headOfFamily) return alert("Please select Head of the Family.");
    if (!value.children && value.children !== 0) return alert("Please enter Number of Children.");
    if (!value.seniorCitizen) return alert("Please select Number of Senior Citizens.");
    if (!value.pwds && value.pwds !== 0) return alert("Please enter Number of PWDs.");
    if (!value.validIdType) return alert("Please select Valid ID Type.");
    if (!value.idNumber) return alert("Please enter ID Number.");
    if (!value.consent) return alert("Please check the consent box.");

    // ✅ generate a simple reference number (temporary)
    const ref = "ERF-" + Date.now();

    // ✅ tell parent to open the success modal
    if (onFinish) onFinish(ref);
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Address & Household Information header */}
      <div className="regInfoHead">
        <p className="regInfoTitle">Address & Household Information</p>
        <div className="regInfoLine" />
      </div>

      <div className="reg2Grid">
        <div className="reg2Field">
          <label className="reg2Label">Purok Zone*</label>
          <input
            className="reg2Control"
            value={value.purokZone || ""}
            onChange={(e) => updateField("purokZone", e.target.value)}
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
          <label className="reg2Label">Number of Children (0-17 years)*</label>
          <input
            className="reg2Control"
            type="number"
            value={value.children || ""}
            onChange={(e) => updateField("children", e.target.value)}
          />
        </div>

        <div className="reg2Field">
          <label className="reg2Label">Number of Senior Citizen*</label>
          <select
            className="reg2Control"
            value={value.seniorCitizen || ""}
            onChange={(e) => updateField("seniorCitizen", e.target.value)}
          >
            <option value="">Select...</option>
            <option value="0">0</option>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4+">4+</option>
          </select>
        </div>

        <div className="reg2Field">
          <label className="reg2Label">Number of PWDs*</label>
          <input
            className="reg2Control"
            type="number"
            value={value.pwds || ""}
            onChange={(e) => updateField("pwds", e.target.value)}
          />
        </div>

        <div className="reg2Field">
          <label className="reg2Label">Valid ID Type*</label>
          <select
            className="reg2Control"
            value={value.validIdType || ""}
            onChange={(e) => updateField("validIdType", e.target.value)}
          >
            <option value="">Select...</option>
            <option value="National ID">National ID</option>
            <option value="Driver's License">Driver's License</option>
            <option value="Passport">Passport</option>
            <option value="Voter's ID">Voter's ID</option>
            <option value="SSS ID">SSS ID</option>
            <option value="UMID">UMID</option>
          </select>
        </div>

        <div className="reg2Field span2">
          <label className="reg2Label">ID Number*</label>
          <input
            className="reg2Control"
            value={value.idNumber || ""}
            onChange={(e) => updateField("idNumber", e.target.value)}
          />
        </div>
      </div>

      {/* Consent Checkbox */}
      <div className="regConsent">
        <div className="regConsentInner">
          <input
            type="checkbox"
            checked={value.consent || false}
            onChange={(e) => updateField("consent", e.target.checked)}
          />
          <span>
            I certify that all information provided is true and correct. I consent
            the processing of my personal data.
          </span>
        </div>
      </div>

      {/* Buttons */}
      <div className="reg2Actions">
        <button type="button" className="reg2BtnGhost" onClick={onBack}>
          Back
        </button>

        <button type="submit" className="reg2BtnPrimary">
          Submit Registration
        </button>
      </div>
    </form>
  );
}
