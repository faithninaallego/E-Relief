import React, { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";

export default function MyProfile() {
  const [resident, setResident] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);

        const ref =
          localStorage.getItem("residentRef") ||
          sessionStorage.getItem("residentRef");

        if (!ref) {
          setResident(null);
          return;
        }

        const snap = await getDoc(doc(db, "residents", ref));
        if (!snap.exists()) {
          setResident(null);
          return;
        }

        setResident(snap.data());
      } catch (e) {
        console.error(e);
        setResident(null);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  if (loading) {
    return (
      <div className="dashWelcome">
        <div className="dashWelcomeSub">Loading your profile...</div>
      </div>
    );
  }

  if (!resident) {
    return (
      <>
        <div className="dashWelcome">
          <div className="dashWelcomeSub">
            We couldn’t load your profile. Please log in again.
          </div>
        </div>
      </>
    );
  }

  const p = resident.profile || {};

  const fullName = `${p.firstName || ""} ${p.middleName || ""} ${p.lastName || ""}`
    .replace(/\s+/g, " ")
    .trim();

  // Optional nicer display for household size
  const householdText =
    typeof p.householdMembers === "number"
      ? `${p.householdMembers} member${p.householdMembers === 1 ? "" : "s"}`
      : p.householdMembers
      ? `${p.householdMembers}`
      : "—";

  return (
    <>
      <div className="dashWelcome">
        <div className="dashWelcomeSub">
          Review your personal and household details
        </div>
      </div>

      {/* PERSONAL */}
      <section className="dashPanel">
        <div className="dashPanelTitle">Personal Information</div>

        <div className="profGrid">
          <Info label="Full Name" value={fullName || "—"} />
          <Info label="Reference Number" value={resident.reference || "—"} />
          <Info label="Date of Birth" value={p.birthdate || "—"} />
          <Info label="Gender" value={p.gender || "—"} />
          <Info label="Civil Status" value={p.civilStatus || "—"} />
          <Info label="Contact Number" value={p.contact || "—"} />
        </div>
      </section>

      {/* ADDRESS */}
      <section className="dashPanel">
        <div className="dashPanelTitle">Address Information</div>

        <div className="profGrid">
          <Info label="House/Lot Number" value={p.houseNumber || "—"} />
          <Info label="Street / Purok" value={p.purok || "—"} />
          <Info label="City / Municipality" value={p.municipality || "—"} />
          <Info label="ZIP Code" value={p.zipCode || "—"} />
        </div>
      </section>

      {/* HOUSEHOLD */}
      <section className="dashPanel">
        <div className="dashPanelTitle">Household Information</div>

        <div className="profGrid">
          <Info label="Household Size" value={householdText} />
          <Info label="Children (0–17)" value={p.children017 ?? "—"} />
          <Info label="Seniors" value={p.seniorCount ?? "—"} />
          <Info label="PWD" value={p.pwdCount ?? "—"} />
        </div>
      </section>
    </>
  );
}

function Info({ label, value }) {
  return (
    <div className="profItem">
      <div className="profLabel">{label}</div>
      <div className="profValue">{value}</div>
    </div>
  );
}