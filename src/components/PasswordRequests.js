import { useEffect, useRef, useState } from "react";
import { FaKey } from "react-icons/fa";
import axios from "axios";
import { BASE_URL } from "../config";
import "./PasswordRequests.css";

const url = BASE_URL + "/api/admin/password-requests";

export default function PasswordRequests({ token }) {
  const dialog = useRef(null);
  const [queue, setQueue] = useState(null);
  const [review, setReview] = useState(null);
  const [issued, setIssued] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (saving) return;
    let active = true;
    let busy = false;
    let pending = false;
    async function refresh() {
      if (document.hidden) return;
      if (busy) { pending = true; return; }
      busy = true;
      try {
        const { data } = await axios.get(url, {
          headers: { Authorization: "Bearer " + token }, timeout: 12000,
        });
        if (active) setQueue(data);
      } catch {
        if (active) setQueue(null);
      } finally {
        busy = false;
        if (pending && active) { pending = false; void refresh(); }
      }
    }
    refresh();
    window.addEventListener("password-update", refresh);
    return () => {
      active = false;
      window.removeEventListener("password-update", refresh);
    };
  }, [token, revision, saving]);

  useEffect(() => {
    if (!issued) return;
    const timer = window.setTimeout(() => setIssued(null), Math.max(0, Date.parse(issued.expiresAt) - Date.now()));
    return () => clearTimeout(timer);
  }, [issued]);

  async function decide(decision) {
    if (!review || saving) return;
    setSaving(true);
    setError("");
    try {
      const { data } = await axios.put(url + "/" + review.id, {
        decision, verified: decision === "approved",
      }, { headers: { Authorization: "Bearer " + token }, timeout: 12000 });
      if (data.code) setIssued({ ...data, phone: review.user.phoneNumber });
      setQueue(previous => previous && ({
        count: Math.max(0, previous.count - 1),
        items: previous.items.filter(row => row.id !== review.id),
      }));
      setReview(null);
    } catch (err) {
      setError(err.response?.data?.message || "Chưa xác nhận được kết quả. Kiểm tra lại danh sách yêu cầu.");
      setReview(null);
    } finally {
      setSaving(false);
    }
  }

  const count = queue?.count || 0;
  return <>
    <button type="button" className="notice-bell password-key" title="Yêu cầu mật khẩu"
      aria-label={"Yêu cầu mật khẩu, " + count + " chờ duyệt"} aria-haspopup="dialog"
      onClick={() => { dialog.current?.showModal(); setRevision(n => n + 1); }}>
      <FaKey aria-hidden="true" />
      {count > 0 && <span aria-live="polite">{count > 99 ? "99+" : count}</span>}
    </button>
    <dialog ref={dialog} className="notice-dialog password-queue" aria-labelledby="request-title"
      onCancel={e => { if (saving) e.preventDefault(); }}
      onClose={() => { setIssued(null); setReview(null); setError(""); }}>
      <div className="notice-heading">
        <strong id="request-title">Yêu cầu mật khẩu</strong>
        <button type="button" disabled={saving} aria-label="Đóng" onClick={() => dialog.current.close()}>×</button>
      </div>
      <div className="notice-list">
        {error && <p role="alert">{error}</p>}
        {issued ? <article>
          <strong>Mã đặt mật khẩu cho {issued.phone}</strong>
          <output>{issued.code}</output>
          <p>Chỉ đưa mã cho chủ số điện thoại đã xác minh. Mã dùng một lần, có hiệu lực 10 phút và chỉ hiển thị tại đây.</p>
          <button onClick={() => setIssued(null)}>Đã giao mã</button>
        </article> : review ? <article>
          <strong>{review.user.fullName} · {review.user.phoneNumber}</strong>
          <p>Hãy gọi đến số trên hoặc kiểm tra quyền sở hữu số điện thoại tại quầy. Chỉ cấp mã cho chính chủ.</p>
          <div className="request-actions">
            <button disabled={saving} onClick={() => decide("approved")}>Đã xác minh, duyệt và cấp mã</button>
            <button disabled={saving} onClick={() => decide("rejected")}>Từ chối</button>
            <button disabled={saving} onClick={() => setReview(null)}>Quay lại</button>
          </div>
        </article> : !queue ? <p>Đang kết nối… <button onClick={() => setRevision(n => n + 1)}>Tải lại</button></p>
          : count === 0 ? <p>Không có yêu cầu chờ duyệt.</p> : <>
            <p>{count} yêu cầu chờ duyệt · Cũ nhất trước</p>
            {queue.items.map(item => <article key={item.id}>
              <strong>{item.user.fullName} · {item.user.phoneNumber}</strong>
              {item.remindedAt && <p role="status">Khách đã gửi lại lúc {new Date(item.remindedAt).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}</p>}
              <div className="notice-meta">
                <time>{new Date(item.requestedAt).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}</time>
                <button onClick={() => { setReview(item); setError(""); }}>Xem yêu cầu</button>
              </div>
            </article>)}
          </>}
      </div>
    </dialog>
  </>;
}
