import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./NotificationBell.css";
import axios from "axios";
import { BASE_URL } from "../config";

const url = BASE_URL + "/api/notifications/orders";

export default function NotificationBell({ token }) {
  const locked = false;
  const dialog = useRef(null);
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (locked || saving) return;
    let stopped = false;
    let busy = false;
    async function load() {
      if (document.hidden || busy) return;
      busy = true;
      try {
        const { data: result } = await axios.get(url, { params: { page }, headers: { Authorization: "Bearer " + token }, timeout: 12000 });
        if (!stopped) {
          setData(result);
          setError("");
        }
      } catch {
        if (!stopped) setError("Không tải được thông báo. Vui lòng thử lại.");
      } finally {
        busy = false;
      }
    }
    load();
    const timer = window.setInterval(load, 30000);
    window.addEventListener("order-alert-update", load);
    document.addEventListener("visibilitychange", load);
    return () => {
      stopped = true;
      clearInterval(timer);
      window.removeEventListener("order-alert-update", load);
      document.removeEventListener("visibilitychange", load);
    };
  }, [locked, page, revision, saving, token]);

  function changePage(number) {
    setData(null);
    setPage(number);
    dialog.current?.querySelector(".notice-list")?.scrollTo(0, 0);
  }

  async function update(item, read, visit = false) {
    if (saving) return;
    setSaving(true);
    try {
      if (read !== item.read) {
        await axios.put(url + "/" + item.id, { read }, { headers: { Authorization: "Bearer " + token } });
      }
      if (visit) {
        dialog.current?.close();
        navigate("/admin/orders/" + item.orderId);
      }
    } catch {
      setError("Không cập nhật được thông báo. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  }

  const count = locked ? 0 : data?.unread || 0;
  return <>
    <button type="button" className="notice-bell" aria-label={"Thông báo, " + count + " chưa đọc"}
      aria-haspopup="dialog" onClick={() => {
        dialog.current?.showModal();
        setRevision(n => n + 1);
      }}>
      <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M18 9a6 6 0 0 0-12 0c0 6-2.5 6-2.5 8.5h17C20.5 15 18 15 18 9ZM10 21a3 3 0 0 0 4 0M12 2v1"/>
      </svg>
      {count > 0 && <span>{count > 99 ? "99+" : count}</span>}
    </button>
    <dialog className="notice-dialog" aria-labelledby="notice-title" ref={dialog}
      onClick={e => { if (e.target === dialog.current) dialog.current?.close(); }}>
      <div>
        <div className="notice-heading">
          <div><strong id="notice-title">Thông báo đơn hàng</strong>
            {!locked && <small>{count} chưa đọc</small>}
          </div>
          <button type="button" aria-label="Đóng" onClick={() => dialog.current?.close()}>×</button>
        </div>
        <div className="notice-list">
          {error && <p role="alert">{error} <button onClick={() => setRevision(n => n + 1)}>Thử lại</button></p>}
          {!data && !error && <p>Đang tải…</p>}
          {data?.items.length === 0 && <p>Chưa có thông báo.</p>}
          {data?.items.map(item => (
            <article key={item.id} className={item.read ? "" : "notice-unread"}>
              <button type="button" className="notice-detail" disabled={saving} onClick={() => update(item, true, true)}>
                <strong>{item.title}</strong>
                <span>{item.message}</span>
              </button>
              <div className="notice-meta">
                <time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString("vi-VN", {
                  timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short",
                })}</time>
                <button type="button" disabled={saving} onClick={() => update(item, !item.read)}>
                  {item.read ? "Đánh dấu chưa đọc" : "Đánh dấu đã đọc"}
                </button>
              </div>
            </article>
          ))}
          {(page > 1 || data?.hasMore) && <div className="notice-pages">
            <button disabled={page === 1} onClick={() => changePage(page - 1)}>Trước</button>
            <span>Trang {page}</span>
            <button disabled={!data?.hasMore} onClick={() => changePage(page + 1)}>Sau</button>
          </div>}
        </div>
      </div>
    </dialog>
  </>;
}
