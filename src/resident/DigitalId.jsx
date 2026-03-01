import { useOutletContext, useNavigate } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";

export default function DigitalId() {
  const navigate = useNavigate();
  const { user } = useOutletContext();

  const status = String(user?.status || "pending").toLowerCase();
  const isApproved = status === "approved";
  const isRejected = status === "rejected";
  const isPending = status === "pending";

  const fullName = user?.name || "Resident";
  const reference = user?.reference || "";

  const downloadQr = () => {
    const canvas = document.getElementById("resident-qr");
    if (!canvas) return;

    const pngUrl = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = pngUrl;
    a.download = `${reference || "resident"}-digital-id.png`;
    a.click();
  };

  // 🔒 LOCKED: PENDING
  if (isPending) {
    return (
      <>
        <div className="dashWelcome">
          <div className="dashWelcomeSub">Digital ID</div>
        </div>

        <section className="dashPanel dashQrCenter">
          <div className="digitalCard">
            <div className="digitalStatus">🟡 Under Review</div>

            <p style={{ marginTop: 10 }}>
              Your registration is currently being reviewed by the barangay.
              Once approved, your Digital ID and QR Code will be generated automatically.
            </p>

            <div style={{ marginTop: 10, fontSize: 13, opacity: 0.85 }}>
              <b>Reference:</b> {reference}
            </div>

            <button
              className="digitalBtn primary"
              type="button"
              onClick={() => navigate("/dashboard")}
              style={{ marginTop: 12 }}
            >
              Back to Dashboard
            </button>

            <div style={{ marginTop: 12, fontSize: 12, opacity: 0.8 }}>
              If you don’t have a phone, you may request assistance at the barangay office and provide your reference number.
            </div>
          </div>
        </section>
      </>
    );
  }

  // 🔒 LOCKED: REJECTED
  if (isRejected) {
    return (
      <>
        <div className="dashWelcome">
          <div className="dashWelcomeSub">Digital ID</div>
        </div>

        <section className="dashPanel dashQrCenter">
          <div className="digitalCard">
            <div className="digitalStatus">🔴 Not Approved</div>

            <p style={{ marginTop: 10 }}>
              Your registration was not approved. Please visit the barangay office to clarify your details
              or submit the required documents.
            </p>

            <div style={{ marginTop: 10, fontSize: 13, opacity: 0.85 }}>
              <b>Reference:</b> {reference}
            </div>

            <button
              className="digitalBtn primary"
              type="button"
              onClick={() => navigate("/dashboard")}
              style={{ marginTop: 12 }}
            >
              Back to Dashboard
            </button>
          </div>
        </section>
      </>
    );
  }

  // ✅ APPROVED VIEW
  return (
    <>
      <div className="dashWelcome">
        <div className="dashWelcomeSub">
          Present this Digital ID during relief distribution for verification.
        </div>
      </div>

      <section className="dashPanel dashQrCenter">
        <div className="digitalCard">
          <QRCodeCanvas
            id="resident-qr"
            value={reference}
            size={220}
            includeMargin={true}
          />

          <div className="digitalName">{fullName}</div>
          <div className="digitalRef">{reference}</div>

          <div className="digitalStatus">✅ Verified & Active</div>

          <button className="digitalBtn primary" type="button" onClick={downloadQr}>
            Download QR Code
          </button>

          <button className="digitalBtn outline" type="button" onClick={() => window.print()}>
            Print Digital ID
          </button>
        </div>

        <div className="digitalGuide">
          <strong>Guidelines:</strong>
          <ul>
            <li>Present your QR Code when claiming relief goods.</li>
            <li>Keep a screenshot or printed copy for offline use.</li>
            <li>Do not share your reference number publicly.</li>
          </ul>
        </div>
      </section>
    </>
  );
}