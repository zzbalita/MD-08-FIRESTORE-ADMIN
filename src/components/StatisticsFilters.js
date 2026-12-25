import React, { useState } from "react";

const VN_TZ = "Asia/Ho_Chi_Minh";

// Date helpers (all in Vietnam time, YYYY-MM-DD strings)
const vnToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: VN_TZ }).format(new Date());
const addDays = (ymd, n) => {
  const d = new Date(`${ymd}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

const PRESETS = [
  { id: "today", label: "Hôm nay", range: () => { const t = vnToday(); return [t, t]; } },
  { id: "7d", label: "7 ngày", range: () => { const t = vnToday(); return [addDays(t, -6), t]; } },
  { id: "30d", label: "30 ngày", range: () => { const t = vnToday(); return [addDays(t, -29), t]; } },
  { id: "month", label: "Tháng này", range: () => { const t = vnToday(); return [`${t.slice(0, 8)}01`, t]; } },
  { id: "all", label: "Tất cả", range: () => ["", ""] },
];

export const fmtVnd = (n) => `${Number(n || 0).toLocaleString("vi-VN")} đ`;

export function useStatisticsRange(initialPreset) {
  const [preset, setPreset] = useState(initialPreset);
  const [range, setRange] = useState(() => PRESETS.find(p => p.id === initialPreset).range());
  const [from, to] = range;

  const applyPreset = (p) => {
    setPreset(p.id);
    setRange(p.range());
  };

  const onDateChange = (which, value) => {
    setPreset("custom");
    setRange(which === "from" ? [value, to] : [from, value]);
  };

  return { from, to, preset, applyPreset, onDateChange };
}

export default function StatisticsFilters({ filters, children }) {
  const { from, to, preset, applyPreset, onDateChange } = filters;
  return (
    <section className="os__panel os__filters">
      <div className="os__chips" role="group" aria-label="Khoảng thời gian nhanh">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`os__chip ${preset === p.id ? "is-active" : ""}`}
            aria-pressed={preset === p.id}
            onClick={() => applyPreset(p)}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="os__dates">
        <label className="os__field">
          <span>Từ ngày</span>
          <input
            type="date"
            value={from}
            max={to || undefined}
            onChange={(e) => onDateChange("from", e.target.value)}
          />
        </label>
        <label className="os__field">
          <span>Đến ngày</span>
          <input
            type="date"
            value={to}
            min={from || undefined}
            onChange={(e) => onDateChange("to", e.target.value)}
          />
        </label>
        {children}
      </div>
    </section>
  );
}
