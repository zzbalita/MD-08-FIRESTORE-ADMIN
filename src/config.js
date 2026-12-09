export const BASE_URL =
  process.env.REACT_APP_API_URL || "https://md08-firestore-api.fly.dev";

// Public URL of the customer storefront (QR points to /qr-login).
// Set REACT_APP_STORE_URL to your hosted store address once deployed.
export const STORE_URL =
  process.env.REACT_APP_STORE_URL || "http://localhost:5173";

export const QR_LOGIN_URL = `${STORE_URL.replace(/\/$/, "")}/qr-login`;
