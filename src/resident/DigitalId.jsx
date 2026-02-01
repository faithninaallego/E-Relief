import myQr from "../assets/images/qr-placeholder.png";

export default function DigitalId() {
  return (
    <>
      <div className="dashWelcome">
        <div className="dashWelcomeSub">
          Show this QR code to claim relief goods
        </div>
      </div>

      <section className="dashPanel dashQrCenter">

        <div className="digitalCard">

          {/* ✅ USE IMPORTED IMAGE */}
          <img
            src={myQr}
            alt="QR Code"
            className="digitalQr"
          />

          <div className="digitalName">Juan Dela Cruz</div>
          <div className="digitalRef">ERP-2026-00742</div>

          <div className="digitalStatus">
            ✓ Verified & Active
          </div>

          <button className="digitalBtn primary">
            Download QR Code
          </button>

          <button className="digitalBtn outline">
            Print Digital ID
          </button>

        </div>

        <div className="digitalGuide">
          <strong>📌 How to Use:</strong>
          <ul>
            <li>Present this QR code during relief distribution</li>
            <li>Keep your digital ID accessible on your phone</li>
            <li>Screenshot or download for offline access</li>
          </ul>
        </div>

      </section>
    </>
  );
}
