import { useEffect } from "react";
import { io } from "socket.io-client";

export function useLiveUpdates(baseURL, token) {
  useEffect(() => {
    if (!token) return;
    const socket = io(baseURL.replace(/\/$/, "") + "/updates", {
      auth: { token }, autoConnect: false, transports: ["websocket", "polling"], tryAllTransports: true,
    });
    function orders() { window.dispatchEvent(new Event("order-alert-update")); }
    function password() { window.dispatchEvent(new Event("password-update")); }
    function sync() {
      if (document.hidden) return;
      orders();
      password();
    }
    socket.on("orders", () => { if (!document.hidden) orders(); });
    socket.on("password", () => { if (!document.hidden) password(); });
    socket.on("inbox", () => {
      if (!document.hidden) window.dispatchEvent(new Event("inbox-update"));
    });
    socket.on("connect", sync);
    socket.on("disconnect", reason => {
      if (reason === "io server disconnect") sync();
    });
    // Recover missed messages on return, even when a proxy blocks sockets.
    let lastFallback = Date.now();
    function fallback() {
      if (!socket.connected && Date.now() - lastFallback > 60000) {
        lastFallback = Date.now();
        sync();
      }
    }
    function visible() {
      if (document.hidden) socket.disconnect();
      else {
        sync();
        socket.connect();
      }
    }
    document.addEventListener("visibilitychange", visible);
    window.addEventListener("pointerdown", fallback);
    window.addEventListener("keydown", fallback);
    if (!document.hidden) socket.connect();
    return () => {
      document.removeEventListener("visibilitychange", visible);
      window.removeEventListener("pointerdown", fallback);
      window.removeEventListener("keydown", fallback);
      socket.off();
      socket.disconnect();
    };
  }, [baseURL, token]);
}
