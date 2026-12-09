import { useMemo, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { STORE_URL as ENV_STORE_URL } from "../config";
import { STORE_NAME } from "../config/storeLabels";

const STORAGE_KEY = "adminPaperStoreUrl";

/** Guess this Mac's LAN address from the Admin page URL when opened on Wi‑Fi. */
function lanStoreGuess() {
  const { hostname, protocol } = window.location;
  if (/^192\.168\.\d+\.\d+$/.test(hostname) || /^10\.\d+\.\d+\.\d+$/.test(hostname)) {
    return `${protocol}//${hostname}:5173`;
  }
  return "";
}

function normalizeStoreUrl(raw) {
  const trimmed = String(raw || "").trim().replace(/\/$/, "");
  if (!trimmed) return ENV_STORE_URL.replace(/\/$/, "");
  try {
    const u = new URL(trimmed);
    if (u.pathname.includes("/qr-login")) {
      u.pathname = u.pathname.replace(/\/qr-login\/?$/, "") || "/";
    }
    return u.origin + (u.pathname === "/" ? "" : u.pathname.replace(/\/$/, ""));
  } catch {
    return trimmed;
  }
}

function isPhoneReachable(url) {
  try {
    const { hostname } = new URL(url);
    if (hostname === "localhost" || hostname === "127.0.0.1") return false;
    return true;
  } catch {
    return false;
  }
}

/**
 * Admin-only helper: generate / print the paper QR for counter login.
 * Customers scan it with their phone camera or the Store "Quét QR" screen.
 */
export default function GuestQR() {
  const presets = useMemo(() => {
    const list = [];
    const lan = lanStoreGuess() || "http://192.168.1.3:5173";
    list.push({ label: "Wi‑Fi (máy này)", value: lan });
    list.push({
      label: "Cửa hàng trực tuyến",
      value: "https://md-08-firestore-store.vercel.app",
    });
    if (ENV_STORE_URL && !list.some((p) => p.value === ENV_STORE_URL.replace(/\/$/, ""))) {
      list.push({ label: "Từ .env", value: ENV_STORE_URL.replace(/\/$/, "") });
    }
    return list;
  }, []);

  const [storeUrl, setStoreUrl] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return normalizeStoreUrl(saved);
    const env = ENV_STORE_URL.replace(/\/$/, "");
    if (isPhoneReachable(env)) return env;
    return presets[0]?.value || env;
  });
  const [draft, setDraft] = useState(storeUrl);
  const [copied, setCopied] = useState(false);

  const qrUrl = `${normalizeStoreUrl(storeUrl)}/qr-login`;
  const phoneOk = isPhoneReachable(qrUrl);

  const applyUrl = (next) => {
    const normalized = normalizeStoreUrl(next);
    setStoreUrl(normalized);
    setDraft(normalized);
    localStorage.setItem(STORAGE_KEY, normalized);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(qrUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (_) {
      // clipboard may be blocked
    }
  };

  const handlePrint = () => window.print();

  const handleDownload = () => {
    const canvas = document.getElementById("guest-qr-canvas");
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = url;
    link.download = "login-qr-paper.png";
    link.click();
  };

  return (
    <div style={styles.page}>
      <div style={styles.badge}>In giấy tại quầy</div>
      <h1 style={styles.title}>In mã QR đăng nhập</h1>
      <p style={styles.subtitle}>
        Khách dùng <strong>camera điện thoại</strong> (hoặc app cửa hàng → Quét QR)
        quét mã này → mở trang đăng nhập → nhập số điện thoại.
      </p>

      <label style={styles.label}>
        Địa chỉ Store trong mã QR (điện thoại phải mở được)
        <input
          style={styles.urlInput}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => applyUrl(draft)}
          onKeyDown={(e) => {
            if (e.key === "Enter") applyUrl(draft);
          }}
          placeholder="https://… hoặc http://192.168.x.x:5173"
        />
      </label>

      <div style={styles.presets}>
        {presets.map((p) => (
          <button
            key={p.value}
            type="button"
            style={{
              ...styles.presetBtn,
              ...(normalizeStoreUrl(storeUrl) === normalizeStoreUrl(p.value)
                ? styles.presetBtnActive
                : {}),
            }}
            onClick={() => applyUrl(p.value)}
          >
            {p.label}
          </button>
        ))}
      </div>

      {!phoneOk && (
        <div style={styles.warning}>
          ⚠️ <code>localhost</code> không mở được từ điện thoại. Chọn{" "}
          <strong>Wi‑Fi (máy này)</strong> (cùng mạng Wi‑Fi) hoặc{" "}
          <strong>Cửa hàng trực tuyến</strong> (cần máy chủ đang hoạt động).
        </div>
      )}

      {phoneOk && qrUrl.includes("192.168.") && (
        <div style={styles.info}>
          Điện thoại và máy tính phải cùng Wi‑Fi. Store API cũng phải lắng nghe LAN
          (ví dụ <code>VITE_API_URL=http://192.168.1.3:5001</code>).
        </div>
      )}

      {phoneOk && qrUrl.includes("vercel.app") && (
        <div style={styles.info}>
          Mã này dùng Store đã deploy. Đăng nhập chỉ thành công khi API cloud
          (Fly / host khác) đang sống — không dùng <code>localhost</code>.
        </div>
      )}

      <div id="qr-print-area" style={styles.card}>
        <QRCodeCanvas
          id="guest-qr-canvas"
          value={qrUrl}
          size={260}
          level="M"
          includeMargin
        />
        <div style={styles.storeName}>{STORE_NAME}</div>
        <div style={styles.scanHint}>Quét bằng điện thoại để đăng nhập</div>
      </div>

      <div style={styles.urlRow}>
        <input style={styles.urlInput} value={qrUrl} readOnly />
        <button type="button" style={styles.btn} onClick={handleCopy}>
          {copied ? "Đã sao chép" : "Sao chép"}
        </button>
      </div>

      <div style={styles.actions}>
        <button
          type="button"
          style={styles.btnPrimary}
          onClick={handlePrint}
          disabled={!phoneOk}
        >
          In mã giấy
        </button>
        <button type="button" style={styles.btn} onClick={handleDownload}>
          Tải PNG
        </button>
      </div>

      <style>{`
        @media print {
          .sidebar, .nav-links, .admin-topbar, .admin-menu-btn { display: none !important; }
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
  badge: {
    display: "inline-block",
    background: "#eef2ff",
    color: "#3730a3",
    fontSize: 12,
    fontWeight: 700,
    padding: "4px 10px",
    borderRadius: 999,
    marginBottom: 10,
  },
  title: { fontSize: 24, fontWeight: 800, marginBottom: 4 },
  subtitle: { color: "#666", marginBottom: 16, lineHeight: 1.55 },
  label: {
    display: "block",
    fontWeight: 700,
    fontSize: 14,
    marginBottom: 8,
    color: "#333",
  },
  presets: { display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  presetBtn: {
    padding: "8px 12px",
    border: "1px solid #ccc",
    background: "#fff",
    borderRadius: 8,
    cursor: "pointer",
    fontWeight: 600,
    fontSize: 13,
  },
  presetBtnActive: {
    borderColor: "#b71c1c",
    background: "#ffebee",
    color: "#b71c1c",
  },
  warning: {
    background: "#fff4e5",
    border: "1px solid #ffcc80",
    borderRadius: 8,
    padding: "12px 14px",
    marginBottom: 16,
    color: "#8a5a00",
    lineHeight: 1.5,
  },
  info: {
    background: "#e8f5e9",
    border: "1px solid #a5d6a7",
    borderRadius: 8,
    padding: "12px 14px",
    marginBottom: 16,
    color: "#1b5e20",
    lineHeight: 1.5,
    fontSize: 14,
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
  urlRow: { display: "flex", gap: 8, marginTop: 20, maxWidth: 520 },
  urlInput: {
    width: "100%",
    boxSizing: "border-box",
    padding: "10px 12px",
    border: "1px solid #ddd",
    borderRadius: 8,
    fontSize: 14,
    marginTop: 6,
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
