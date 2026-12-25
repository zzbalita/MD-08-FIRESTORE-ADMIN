import React, { useState } from "react";
import { today, money, tabs, yieldRate } from "./fields";

const labels = {
  batch: "Ghi chú / nguồn heo (tùy chọn)",
  tax: "Khoản thuế / kỳ thuế",
  labor: "Người nhận / ca làm",
  operating: "Nội dung chi phí",
};

export default function EntryForm({ kind, entry, onSave, onClose, saving, error }) {
  const batch = kind === "batch";
  const closing = kind === "closing";
  const [values, setValues] = useState(() => ({
    day: entry.day || today(), note: entry.note || "", pigCount: entry.pigCount || 1,
    usableKg: entry.usableGrams ? entry.usableGrams / 1000 : "",
    liveKg: entry.liveGrams ? entry.liveGrams / 1000 : "",
    pricePerKg: entry.pricePerKg || "", slaughter: entry.slaughter || "",
    transport: entry.transport || "", amount: entry.amount || "",
  }));
  function field(key) {
    return { value: values[key], onChange: e => setValues({ ...values, [key]: e.target.value }) };
  }
  const liveGrams = Math.round(Number(values.liveKg) * 1000);
  const usableGrams = values.usableKg === "" ? null : Math.round(Number(values.usableKg) * 1000);
  const purchase = Math.round(liveGrams * Number(values.pricePerKg) / 1000);
  const total = purchase + Number(values.slaughter) + Number(values.transport);
  function submit(e) {
    e.preventDefault();
    const data = { day: values.day, note: values.note.trim(), kind };
    if (batch) {
      data.liveGrams = liveGrams;
      data.usableGrams = usableGrams;
      for (const key of ["pigCount", "pricePerKg", "slaughter", "transport"]) data[key] = Number(values[key]);
    } else data.amount = Number(values.amount);
    onSave(data);
  }

  return (
    <form className="os__panel finance-form" onSubmit={submit}>
      <h3 className="os__panel-title">{entry.id ? "Chỉnh sửa" : "Thêm mới"} · {closing ? "Tồn cuối ngày" : tabs[kind]}</h3>
      <div className="finance-fields">
        <label>Ngày ghi nhận
          <input type="date" required max={today()} {...field("day")} />
        </label>
        {batch && <>
          <label>Số lượng heo (con)
            <input type="number" min="1" max="10000" required {...field("pigCount")} />
          </label>
          <label>Tổng trọng lượng heo hơi (kg)
            <input type="number" min="0.001" max="10000" step="0.001" required {...field("liveKg")} />
          </label>
          <label>Khối lượng thực thu (kg, tùy chọn)
            <input type="number" min="0.001" max={values.liveKg || 10000} step="0.001" {...field("usableKg")} />
            <small>Tổng cân các phần bán được sau giết mổ. Có thể bổ sung sau.</small>
          </label>
          <label>Giá mua (₫/kg)
            <input type="number" min="1" max="10000000" required {...field("pricePerKg")} />
          </label>
          <label>Phí giết mổ (₫)<input type="number" min="0" placeholder="0" {...field("slaughter")} /></label>
          <label>Vận chuyển (₫)<input type="number" min="0" placeholder="0" {...field("transport")} /></label>
        </>}
        {!closing && <label>{labels[kind]}
          <input type="text" required={!batch} maxLength={250} {...field("note")} />
        </label>}
        {!batch && <label>{closing ? "Giá vốn thịt còn lại (₫)" : "Số tiền (₫)"}
          <input type="number" min="1" max="1000000000000" required {...field("amount")} />
        </label>}
      </div>
      {closing && <p className="os__subtitle">Chỉ ghi khi còn hàng qua đêm. Nhập tổng giá vốn còn lại mỗi cuối ngày.
        Nếu đã bán hết, bỏ qua hoặc xóa bản ghi tồn của ngày đó.</p>}
      {batch && <div className="finance-preview">
        <span>Tiền mua heo <b>{money(purchase)}</b></span>
        <span>Tổng chi phí nhập <b>{money(total)}</b></span>
        {usableGrams > 0 && usableGrams <= liveGrams && <>
          <span>Tỷ lệ thu hồi <b>{yieldRate(usableGrams, liveGrams)}</b></span>
          <span>Giá vốn/kg thực thu <b>{total ? money(total * 1000 / usableGrams) : "—"}</b></span>
        </>}
      </div>}
      {error && <p role="alert" className="os__error">{error}</p>}
      <div className="finance-actions">
        <button type="submit" disabled={saving} className="finance-primary">{saving ? "Đang lưu…" : "Lưu"}</button>
        <button type="button" disabled={saving} onClick={onClose}>Hủy</button>
      </div>
    </form>
  );
}
