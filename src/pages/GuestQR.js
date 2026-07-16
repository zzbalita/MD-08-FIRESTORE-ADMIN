import { useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { STORE_URL } from "../config";
import { STORE_NAME } from "../config/storeLabels";

export default function GuestQR() {
  const [copied, setCopied] = useState(false);
  const storeUrl = STORE_URL;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(storeUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (_) {
      // clipboard may be blocked; ignore
    }
  };

  const handlePrint = () => window.print();

  const handleDownload = () => {
    const canvas = document.getElementById("guest-qr-canvas");
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = url;
    link.download = "guest-qr.png";
    link.click();
  };

  const isPlaceholder = storeUrl.includes("localhost");

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Mã QR cho khách</h1>
      <p style={styles.subtitle}>
        Khách quét mã tại quầy chợ để xem thịt và đặt trước.
      </p>

      {isPlaceholder && (
        <div style={styles.warning}>
          ⚠️ Đang dùng địa chỉ tạm (<code>{storeUrl}</code>). Điện thoại của khách
          sẽ không mở được. Hãy đăng tải cửa hàng lên một địa chỉ web công khai và
          đặt biến <code>REACT_APP_STORE_URL</code> thành địa chỉ đó.
        </div>
      )}

      <div id="qr-print-area" style={styles.card}>
        <QRCodeCanvas
          id="guest-qr-canvas"
          value={storeUrl}
          size={260}
          level="M"
          includeMargin
        />
        <div style={styles.storeName}>{STORE_NAME}</div>
        <div style={styles.scanHint}>Quét mã — đặt thịt trước</div>
      </div>

      <div style={styles.urlRow}>
        <input style={styles.urlInput} value={storeUrl} readOnly />
        <button style={styles.btn} onClick={handleCopy}>
          {copied ? "Đã sao chép" : "Sao chép"}
        </button>
      </div>

      <div style={styles.actions}>
        <button style={styles.btnPrimary} onClick={handlePrint}>
          In mã QR
        </button>
        <button style={styles.btn} onClick={handleDownload}>
          Tải ảnh PNG
        </button>
      </div>

      <style>{`
        @media print {
          .sidebar, .nav-links { display: none !important; }
          #qr-print-area { box-shadow: none !important; }
          body * { visibility: hidden; }
          #qr-print-area, #qr-print-area * { visibility: visible; }
          #qr-print-area {
            position: absolute; top: 40px; left: 50%;
            transform: translateX(-50%);
          }
        }
      `}</style>
    </div>
  );
}

const styles = {
  page: { padding: "24px", maxWidth: 640 },
  title: { fontSize: 24, fontWeight: 800, marginBottom: 4 },
  subtitle: { color: "#666", marginBottom: 20 },
  warning: {
    background: "#fff4e5",
    border: "1px solid #ffcc80",
    borderRadius: 8,
    padding: "12px 14px",
    marginBottom: 20,
    color: "#8a5a00",
    lineHeight: 1.5,
  },
  card: {
    display: "inline-flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 10,
    background: "#fff",
    padding: 24,
    borderRadius: 16,
    boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
  },
  storeName: { fontSize: 18, fontWeight: 800, color: "#b71c1c" },
  scanHint: { fontSize: 14, color: "#555" },
  urlRow: { display: "flex", gap: 8, marginTop: 20, maxWidth: 420 },
  urlInput: {
    flex: 1,
    padding: "10px 12px",
    border: "1px solid #ddd",
    borderRadius: 8,
    fontSize: 14,
  },
  actions: { display: "flex", gap: 10, marginTop: 12 },
  btn: {
    padding: "10px 18px",
    border: "1px solid #ccc",
    background: "#fff",
    borderRadius: 8,
    cursor: "pointer",
    fontWeight: 600,
  },
  btnPrimary: {
    padding: "10px 18px",
    border: "none",
    background: "#b71c1c",
    color: "#fff",
    borderRadius: 8,
    cursor: "pointer",
    fontWeight: 700,
  },
};
