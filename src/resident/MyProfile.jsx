export default function MyProfile() {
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
          <Info label="Full Name" value="Juan Dalisay Cruz" />
          <Info label="Reference Number" value="ERF-2026-00742" />
          <Info label="Date of Birth" value="January 15, 1985" />
          <Info label="Gender" value="Male" />
          <Info label="Civil Status" value="Married" />
          <Info label="Contact Number" value="091563241751" />
        </div>
      </section>

      {/* ADDRESS */}
      <section className="dashPanel">
        <div className="dashPanelTitle">Address Information</div>

        <div className="profGrid">
          <Info label="House/Lot Number" value="Block 5" />
          <Info label="Street / Purok" value="Purok 1" />
          <Info label="City / Municipality" value="Toledo City" />
          <Info label="ZIP Code" value="6038" />
        </div>
      </section>

      {/* HOUSEHOLD */}
      <section className="dashPanel">
        <div className="dashPanelTitle">Household Information</div>

        <div className="profGrid">
          <Info label="Household Size" value="5 members" />
          <Info label="Children" value="3" />
          <Info label="Seniors" value="0" />
          <Info label="PWD" value="0" />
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
