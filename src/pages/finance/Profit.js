import React from "react";
import { dayLabel, money } from "./fields";

export function Metrics({ items }) {
  return <section className="os__kpis">
    {items.map(([label, value, tone]) => (
      <article key={label} className={`os__kpi os__kpi--${tone || "blue"}`}>
        <span className="os__kpi-label">{label}</span>
        <strong className="os__kpi-value">{value}</strong>
      </article>
    ))}
  </section>;
}

export default function Profit({ report, period, setPeriod }) {
  const { summary: s, periods, issues } = report;
  const margin = s.profit == null || !s.revenue ? "—" :
    (s.profit / s.revenue).toLocaleString("vi-VN", { style: "percent", maximumFractionDigits: 2 });
  return <>
    {issues.length > 0 && <div className="os__error" role="alert">
      <strong>Chưa đủ dữ liệu tính lợi nhuận.</strong>
      <details><summary>Kiểm tra {issues.length} ngày trong mục Nhập heo</summary>
        {issues.map(issue => <div key={issue.day}>{dayLabel(issue.day)} · {issue.reason === "closing"
          ? "Tồn cuối ngày vượt tổng vốn đầu ngày và tiền nhập."
          : "Có đơn đã giao nhưng chưa ghi tiền nhập hoặc tồn từ hôm trước."}</div>)}
      </details>
    </div>}
    <Metrics items={[
      ["Doanh thu đã giao", money(s.revenue)],
      ["Tổng chi đã ghi", money(s.purchased + s.expenses), "amber"],
      ["Lợi nhuận ước tính", money(s.profit), "green"],
      ["Tỷ suất lợi nhuận", margin, "violet"],
    ]} />
    <div className="finance-columns">
      <section className="os__panel">
        <h3 className="os__panel-title">Thu và chi trong kỳ</h3>
        <dl>{[
          ["Doanh thu", s.revenue], ["Nhập heo", s.purchased], ["Nhân công", s.labor],
          ["Thuế", s.tax], ["Chi phí khác", s.operating], ["Doanh thu trừ tổng chi", s.balance],
        ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{money(value)}</dd></div>)}</dl>
      </section>
      <section className="os__panel">
        <h3 className="os__panel-title">Điều chỉnh tồn kho</h3>
        <dl>{[
          ["Tồn đầu kỳ", s.opening], ["Tồn cuối kỳ", s.closing], ["Giá vốn trong kỳ", s.cost],
          ["Lợi nhuận ước tính", s.profit],
        ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{money(value)}</dd></div>)}</dl>
        <p className="os__subtitle">Lợi nhuận bằng doanh thu trừ tổng chi, trừ tồn đầu kỳ và cộng tồn cuối kỳ.
          Ngày không ghi tồn được tính là hết hàng.</p>
      </section>
    </div>
    <section className="os__panel">
      <div className="os__panel-head">
        <h3 className="os__panel-title">So sánh theo thời gian</h3>
        <div className="os__segment">
          {Object.entries({ day: "Ngày", week: "Tuần", month: "Tháng" }).map(([id, label]) =>
            <button type="button" key={id} className={period === id ? "is-active" : ""}
              aria-pressed={period === id} onClick={() => setPeriod(id)}>{label}</button>)}
        </div>
      </div>
      <div className="os__table-wrap"><table className="os__table">
        <thead><tr>
          <th>{period === "week" ? "Tuần từ" : period === "month" ? "Tháng" : "Ngày"}</th>
          {["Đơn giao", "Doanh thu", "Nhập heo", "Nhân công", "Thuế", "Khác", "Lợi nhuận"].map(k =>
            <th className="os__num" key={k}>{k}</th>)}
        </tr></thead>
        <tbody>
          {periods.map(row => <tr key={row.key}>
            <td>{dayLabel(row.key)}</td><td className="os__num">{row.orders}</td>
            {["revenue", "purchased", "labor", "tax", "operating", "profit"].map(k =>
              <td className="os__num" key={k}>{money(row[k])}</td>)}
          </tr>)}
          {!periods.length && <tr><td colSpan={8}>Chưa có giao dịch trong kỳ này.</td></tr>}
        </tbody>
      </table></div>
    </section>
  </>;
}
