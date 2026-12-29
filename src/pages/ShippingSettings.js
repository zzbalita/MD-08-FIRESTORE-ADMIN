import { useEffect, useState } from "react";
import axios from "axios";
import { BASE_URL } from "../config";
import { money } from "./finance/fields";
import "./StyleWeb/ShippingSettings.css";

const url = BASE_URL + "/api/shipping";

export default function ShippingSettings() {
  const [current, setCurrent] = useState(null);
  const [fee, setFee] = useState("");
  const [minimum, setMinimum] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    axios.get(url, { signal: controller.signal }).then(({ data }) => {
      setCurrent(data);
      setNotice("");
    }).catch(() => {
      if (!controller.signal.aborted) setNotice("Không tải được phí giao hàng.");
    });
    return () => controller.abort();
  }, [retry]);

  function edit() {
    setFee(String(current.fee));
    setMinimum(String(current.freeFrom ?? ""));
    setEditing(true);
    setNotice("");
  }

  async function save(event) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setNotice("");
    try {
      const { data } = await axios.put(url, {
        fee: Number(fee), freeFrom: minimum && Number(fee) > 0 ? Number(minimum) : null,
      });
      setCurrent(data);
      setEditing(false);
      setNotice("Đã lưu phí giao hàng cho đơn mới.");
    } catch (error) {
      setNotice(error.response?.data?.message || "Không lưu được phí giao hàng. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  }

  return <section className="delivery-settings" aria-label="Phí giao hàng">
    <div className="delivery-settings__summary">
      <div>
        <strong>Phí giao hàng</strong>
        {current && <span>{current.fee ? money(current.fee) : "Miễn phí"}
          {current.freeFrom && " · Miễn phí từ " + money(current.freeFrom)}</span>}
      </div>
      {!editing && current && <button type="button" onClick={edit}>Chỉnh sửa</button>}
      {!current && notice && <button onClick={() => setRetry(n => n + 1)}>Thử lại</button>}
    </div>
    {editing && <form onSubmit={save}>
      <label>Phí mỗi đơn (₫)
        <input type="number" required min="0" max="2147483647" value={fee}
          onChange={e => setFee(e.target.value)} />
        <small>Nhập 0 để miễn phí mọi đơn.</small>
      </label>
      <label>Miễn phí cho đơn từ (₫)
        <input type="number" min="1" max="2147483647" disabled={Number(fee) === 0}
          placeholder="Không áp dụng" value={Number(fee) === 0 ? "" : minimum}
          onChange={e => setMinimum(e.target.value)} />
        <small>Tính trên tiền hàng. Để trống nếu không áp dụng.</small>
      </label>
      <div>
        <button type="submit" disabled={saving}>{saving ? "Đang lưu…" : "Lưu phí"}</button>
        <button type="button" disabled={saving} onClick={() => { setEditing(false); setNotice(""); }}>Hủy</button>
      </div>
    </form>}
    {notice && <p role="status">{notice}</p>}
  </section>;
}
