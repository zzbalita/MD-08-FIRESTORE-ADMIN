import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import {
  ComposedChart, Bar, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";
import { BASE_URL } from "../config";
import { useAdminAuth } from "../contexts/AdminAuthContext";
import { StatisticsContext } from "../layouts/AdminLayout";
import "./StyleWeb/OrderStatistics.css";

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

const fmtVnd = (n) => `${Number(n || 0).toLocaleString("vi-VN")} đ`;
const fmtCompact = (n) => {
  const v = Number(n || 0);
  if (Math.abs(v) >= 1e9) return `${(v / 1e9).toFixed(1)} tỷ`;
  if (Math.abs(v) >= 1e6) return `${(v / 1e6).toFixed(1)} tr`;
  if (Math.abs(v) >= 1e3) return `${(v / 1e3).toFixed(0)}k`;
  return String(v);
};
const fmtLabel = (key, period) => {
  if (!key) return "";
  if (period === "month") {
    const [y, m] = key.split("-");
    return `${m}/${y}`;
  }
  const [, m, d] = key.split("-");
  return `${d}/${m}`;
};

function displayPhone(phone) {
  return phone || "—";
}

export default function OrderStatistics() {
  const { adminToken } = useAdminAuth();
  const { refreshKey } = useContext(StatisticsContext);

  const [preset, setPreset] = useState("7d");
  const [period, setPeriod] = useState("day"); // day | month
  const [range, setRange] = useState(() => PRESETS.find((p) => p.id === "7d").range());
  const [summary, setSummary] = useState({});
  const [chartData, setChartData] = useState([]);
  const [topCustomers, setTopCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [from, to] = range;

  const applyPreset = (p) => {
    setPreset(p.id);
    setRange(p.range());
  };

  const onDateChange = (which, value) => {
    setPreset("custom");
    setRange(which === "from" ? [value, to] : [from, value]);
  };

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const query = new URLSearchParams({ groupBy: period, from, to }).toString();
        const res = await axios.get(`${BASE_URL}/api/admin/statistics/orders?${query}`, {
          headers: { Authorization: `Bearer ${adminToken}` },
          signal: controller.signal,
        });
        setSummary(res.data.summary || {});
        setChartData(res.data.trend || []);
        setTopCustomers(res.data.topCustomers || []);
      } catch (err) {
        if (axios.isCancel(err)) return;
        console.error("Lỗi khi lấy thống kê đơn hàng:", err);
        setError("Không thể tải thống kê. Vui lòng thử lại.");
      } finally {
        setLoading(false);
      }
    };
    load();
    return () => controller.abort();
  }, [from, to, period, refreshKey, adminToken]);

  const rangeLabel = from && to
    ? `${from.split("-").reverse().join("/")} – ${to.split("-").reverse().join("/")}`
    : "Tất cả thời gian";

  const kpis = [
    { id: "revenue", label: "Doanh thu", value: fmtVnd(summary.totalRevenue), tone: "blue" },
    { id: "profit", label: "Lợi nhuận", value: fmtVnd(summary.totalProfit), tone: "green" },
    { id: "orders", label: "Tổng đơn", value: summary.totalOrders || 0, tone: "violet" },
    { id: "cost", label: "Giá vốn", value: fmtVnd(summary.totalCost), tone: "amber" },
  ];

  const statusTiles = [
    { id: "pending", label: "Chờ xác nhận", value: summary.pendingOrders || 0, tone: "amber" },
    { id: "confirmed", label: "Đã xác nhận", value: summary.confirmedOrders || 0, tone: "blue" },
    { id: "delivered", label: "Đã giao hàng", value: summary.deliveredOrders || 0, tone: "green" },
  ];

  return (
    <div className="os">
      <header className="os__header">
        <div>
          <h2 className="os__title">Doanh thu & Đơn hàng</h2>
          <p className="os__subtitle">Thống kê theo giờ Việt Nam (UTC+7) · {rangeLabel}</p>
        </div>
      </header>

      {/* Bộ lọc ngày */}
      <section className="os__panel os__filters">
        <div className="os__chips" role="group" aria-label="Khoảng thời gian nhanh">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`os__chip ${preset === p.id ? "is-active" : ""}`}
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
          <div className="os__segment" role="group" aria-label="Nhóm theo">
            <button
              type="button"
              className={period === "day" ? "is-active" : ""}
              onClick={() => setPeriod("day")}
            >
              Theo ngày
            </button>
            <button
              type="button"
              className={period === "month" ? "is-active" : ""}
              onClick={() => setPeriod("month")}
            >
              Theo tháng
            </button>
          </div>
        </div>
      </section>

      {error && <div className="os__error">{error}</div>}

      {/* Chỉ số chính */}
      <section className="os__kpis">
        {kpis.map((k) => (
          <article key={k.id} className={`os__kpi os__kpi--${k.tone}`}>
            <span className="os__kpi-label">{k.label}</span>
            <strong className="os__kpi-value">{k.value}</strong>
          </article>
        ))}
      </section>

      {/* Trạng thái đơn + hôm nay */}
      <section className="os__row">
        <div className="os__panel os__status">
          <h3 className="os__panel-title">Trạng thái đơn</h3>
          <div className="os__status-grid">
            {statusTiles.map((s) => (
              <div key={s.id} className={`os__status-tile os__status-tile--${s.tone}`}>
                <span>{s.label}</span>
                <strong>{s.value}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="os__panel os__today">
          <h3 className="os__panel-title">Hôm nay</h3>
          <div className="os__today-grid">
            <div>
              <span>Doanh thu</span>
              <strong>{fmtVnd(summary.todayRevenue)}</strong>
            </div>
            <div>
              <span>Lợi nhuận</span>
              <strong>{fmtVnd(summary.todayProfit)}</strong>
            </div>
          </div>
        </div>
      </section>

      {/* Biểu đồ */}
      <section className="os__panel os__chart">
        <div className="os__panel-head">
          <h3 className="os__panel-title">Xu hướng {period === "month" ? "theo tháng" : "theo ngày"}</h3>
          <div className="os__legend-hint">Cột: doanh thu · Đường: lợi nhuận, đơn đã giao</div>
        </div>

        {loading ? (
          <div className="os__empty">Đang tải biểu đồ…</div>
        ) : chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={360}>
            <ComposedChart data={chartData} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
              <CartesianGrid stroke="#eef2f7" vertical={false} />
              <XAxis
                dataKey="date"
                tickFormatter={(v) => fmtLabel(v, period)}
                tick={{ fill: "#6b7280", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                minTickGap={12}
              />
              <YAxis
                yAxisId="money"
                tickFormatter={fmtCompact}
                tick={{ fill: "#6b7280", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={56}
              />
              <YAxis
                yAxisId="count"
                orientation="right"
                allowDecimals={false}
                tick={{ fill: "#6b7280", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={40}
              />
              <Tooltip
                cursor={{ fill: "#f8fafc" }}
                labelFormatter={(v) => fmtLabel(v, period)}
                formatter={(value, name) =>
                  name === "Đơn đã giao" ? [value, name] : [fmtVnd(value), name]
                }
                contentStyle={{ borderRadius: 10, border: "1px solid #e5e7eb", boxShadow: "0 4px 12px rgba(0,0,0,0.06)" }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              <Bar yAxisId="money" dataKey="revenue" name="Doanh thu" fill="#60a5fa" radius={[6, 6, 0, 0]} maxBarSize={36} />
              <Line yAxisId="money" type="monotone" dataKey="profit" name="Lợi nhuận" stroke="#10b981" strokeWidth={2.5} dot={false} />
              <Line yAxisId="count" type="monotone" dataKey="orders" name="Đơn đã giao" stroke="#8b5cf6" strokeWidth={2} strokeDasharray="5 4" dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        ) : (
          <div className="os__empty">Không có dữ liệu trong khoảng thời gian này</div>
        )}
      </section>

      {/* Top khách hàng */}
      <section className="os__panel">
        <h3 className="os__panel-title">Top khách hàng</h3>
        <div className="os__table-wrap">
          <table className="os__table">
            <thead>
              <tr>
                <th className="os__col-rank">#</th>
                <th>Tên</th>
                <th>Số điện thoại</th>
                <th className="os__num">Tổng chi tiêu</th>
                <th className="os__num">Số đơn</th>
              </tr>
            </thead>
            <tbody>
              {topCustomers.length > 0 ? (
                topCustomers.map((c, i) => (
                  <tr key={c._id}>
                    <td className="os__col-rank">{i + 1}</td>
                    <td>{c.name || "Ẩn danh"}</td>
                    <td>{displayPhone(c.phone_number)}</td>
                    <td className="os__num">{fmtVnd(c.totalSpent)}</td>
                    <td className="os__num">{c.totalOrders}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="os__empty-cell">Không có dữ liệu</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
