import { useLiveUpdates } from "./useLiveUpdates";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./OrderAlerts.css";
import PasswordRequests from "./PasswordRequests";
import NotificationBell from "./NotificationBell";
import axios from "axios";
import { BASE_URL } from "../config";
import { isAdmin, useAdminAuth } from "../contexts/AdminAuthContext";

export default function OrderAlerts() {
  const { adminToken, adminInfo } = useAdminAuth();
  useLiveUpdates(BASE_URL, adminToken);
  return adminToken ? <>
    {isAdmin(adminInfo) && <PasswordRequests key={"requests-" + adminToken} token={adminToken} />}
    <NotificationBell key={adminToken} token={adminToken} />
    <Inbox key={"alerts-" + adminToken} token={adminToken} />
  </> : null;
}

function Inbox({ token }) {
  const [feed, setFeed] = useState(null);
  useEffect(() => {
    let stopped = false;
    let busy = false;
    let pending = false;
    async function refresh() {
      if (document.hidden) return;
      if (busy) { pending = true; return; }
      busy = true;
      try {
        const { data } = await axios.get(BASE_URL + "/api/orders/alerts", {
          headers: { Authorization: "Bearer " + token }, timeout: 10000,
        });
        if (stopped || data.kind !== "incoming") return;
        setFeed(data);
      } catch {
        if (!stopped) setFeed(null);
      } finally {
        busy = false;
        if (pending && !stopped) { pending = false; void refresh(); }
      }
    }
    refresh();
    window.addEventListener("order-alert-update", refresh);
    return () => {
      stopped = true;
      window.removeEventListener("order-alert-update", refresh);
    };
  }, [token]);

  if (!feed) return null;
  const key = "order-alerts:" + feed.kind + ":" + feed.userId;
  const seen = new Set((localStorage.getItem(key) || "").split(","));
  const unread = feed.ids.filter(id => !seen.has(id));
  const id = unread[0];
  if (!id) return null;
  function dismiss() {
    seen.add(id);
    localStorage.setItem(key, Array.from(seen).filter(Boolean).slice(-100).join(","));
    setFeed({ ...feed, ids: unread.slice(1) });
  }

  return (
    <aside className="order-alert" role="status" aria-live="polite">
      <Link to={"/admin/orders/" + id} onClick={dismiss}>
        <strong>Có đơn mới #{id.slice(-6).toUpperCase()}</strong>
        <span>Xem đơn hàng → {unread.length > 1 && " · Còn " + (unread.length - 1) + " thông báo"}</span>
      </Link>
      <button type="button" aria-label="Đóng thông báo" onClick={dismiss}>×</button>
    </aside>
  );
}
