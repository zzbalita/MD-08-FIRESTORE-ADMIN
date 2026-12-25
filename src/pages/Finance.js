import React, { useEffect, useState } from "react";
import { Navigate, NavLink, useParams } from "react-router-dom";
import axios from "axios";
import { BASE_URL } from "../config";
import { useAdminAuth } from "../contexts/AdminAuthContext";
import StatisticsFilters, { useStatisticsRange } from "../components/StatisticsFilters";
import { tabs, dayLabel, kg, money, sum, yieldRate } from "./finance/fields";
import EntryForm from "./finance/EntryForm";
import Profit, { Metrics } from "./finance/Profit";
import "./StyleWeb/OrderStatistics.css";
import "./StyleWeb/Finance.css";

const url = BASE_URL + "/api/admin/finance";
const hints = {
  batch: "Ghi tổng số heo và cân nặng cả ngày. Nếu có nhiều giá mua, nhập riêng từng mức giá.",
  tax: "Ghi số thuế thực tế theo ngày phát sinh. Không tự tính thuế suất.",
  labor: "Ghi tiền công hoặc phụ cấp theo người nhận hoặc ca làm. Không nhập lại phí giết mổ.",
  operating: "Ghi tiền thuê, điện nước, giao hàng và các khoản chưa tính vào chi phí nhập heo, thuế hoặc nhân công.",
  profit: "Doanh thu gồm phí giao hàng, tính theo ngày giao hoặc nhận tại quầy (giờ Việt Nam).",
};

function History({ tab, report, onEdit, onDelete, saving }) {
  const batch = tab === "batch";
  const rows = report.entries.filter(e => e.kind === tab);
  const closing = report.entries.filter(e => e.kind === "closing");
  function actions(row) {
    return <div className="finance-actions">
      <button type="button" disabled={saving} onClick={() => onEdit(row)}>Sửa</button>
      <button type="button" disabled={saving} onClick={() => onDelete(row)}>Xóa</button>
    </div>;
  }
  return <>
    <Metrics items={batch ? [
      ["Số heo đã nhập", sum(rows, "pigCount") + " con"], ["Tổng cân heo hơi", kg(sum(rows, "liveGrams")), "green"],
      ["Tổng chi phí nhập", money(sum(rows, "amount")), "amber"],
    ] : [["Số lần ghi nhận", rows.length], ["Tổng trong kỳ", money(sum(rows, "amount")), "amber"]]} />
    <section className="os__panel">
      <h3 className="os__panel-title">{batch ? "Lịch sử nhập heo" : "Lịch sử ghi nhận"}</h3>
      <div className="os__table-wrap"><table className="os__table">
        <thead><tr>
          <th>Ngày</th><th>{batch ? "Ghi chú" : "Nội dung"}</th>
          {batch && ["Số con", "Heo hơi", "Thực thu", "Thu hồi", "Giá/kg", "Giết mổ", "Vận chuyển"].map(c =>
            <th key={c} className="os__num">{c}</th>)}
          <th className="os__num">{batch ? "Tổng chi phí" : "Số tiền"}</th><th>Thao tác</th>
        </tr></thead>
        <tbody>
          {rows.map(row => <tr key={row.id}>
            <td>{dayLabel(row.day)}</td><td className="finance-note">{row.note || "—"}</td>
            {batch && <>
              <td className="os__num">{row.pigCount}</td><td className="os__num">{kg(row.liveGrams)}</td>
              <td className="os__num">{row.usableGrams ? kg(row.usableGrams) : "—"}</td>
              <td className="os__num">{yieldRate(row.usableGrams, row.liveGrams)}</td>
              <td className="os__num">{money(row.pricePerKg)}</td><td className="os__num">{money(row.slaughter)}</td>
              <td className="os__num">{money(row.transport)}</td>
            </>}
            <td className="os__num">{money(row.amount)}</td><td>{actions(row)}</td>
          </tr>)}
          {!rows.length && <tr><td colSpan={batch ? 11 : 4}>Chưa có dữ liệu trong kỳ này.</td></tr>}
        </tbody>
      </table></div>
    </section>
    {batch && <section className="os__panel">
      <div className="os__panel-head">
        <h3 className="os__panel-title">Tồn cuối ngày (tùy chọn)</h3>
        <div className="finance-actions"><button type="button" disabled={saving}
          onClick={() => onEdit({ kind: "closing" })}>Ghi tồn cuối ngày</button></div>
      </div>
      <p className="os__subtitle">Nếu còn thịt qua đêm, ghi lại giá vốn mỗi cuối ngày để chuyển sang ngày hôm sau. Ngày không ghi được tính là hết hàng.</p>
      {closing.length > 0 && <div className="os__table-wrap"><table className="os__table">
        <thead><tr><th>Ngày</th><th className="os__num">Giá vốn còn lại</th><th>Thao tác</th></tr></thead>
        <tbody>{closing.map(row => <tr key={row.id}>
          <td>{dayLabel(row.day)}</td><td className="os__num">{money(row.amount)}</td><td>{actions(row)}</td>
        </tr>)}</tbody>
      </table></div>}
    </section>}
  </>;
}

function Ledger({ tab }) {
  const { adminToken } = useAdminAuth();
  const filters = useStatisticsRange("month");
  const { from, to } = filters;
  const [period, setPeriod] = useState("day");
  const [report, setReport] = useState(null);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setReport(null);
    setError("");
    axios.get(url, {
      params: { from, to, period }, signal: controller.signal,
      headers: { Authorization: "Bearer " + adminToken },
    }).then(({ data }) => {
      if (!controller.signal.aborted) setReport(data);
    }).catch(err => {
      if (!controller.signal.aborted) setError(err.response?.data?.message || "Không thể tải dữ liệu.");
    });
    return () => controller.abort();
  }, [adminToken, from, to, period, revision]);

  function edit(row) {
    setEditing(row);
    setError("");
    setNotice("");
    if (row) window.scrollTo(0, 0);
  }

  async function change(data, removing) {
    if (saving) return;
    if (removing && !window.confirm("Xóa “" + (removing.note || (removing.kind === "closing" ? "Tồn cuối ngày" : "Nhập heo")) + "” ngày " + dayLabel(removing.day) + "? Báo cáo sẽ được tính lại.")) return;
    const id = removing?.id || editing?.id;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await axios({
        url: id ? url + "/" + id : url, method: removing ? "delete" : id ? "put" : "post",
        headers: { Authorization: "Bearer " + adminToken }, data,
      });
      setEditing(null);
      const outside = data && (data.day < from || (to && data.day > to));
      setNotice(removing ? "Đã xóa." : outside ? "Đã lưu. Ngày ghi nhận nằm ngoài kỳ đang xem." : "Đã lưu.");
      setRevision(n => n + 1);
    } catch (err) {
      setError(err.response?.data?.message || "Không thể lưu thay đổi.");
    } finally {
      setSaving(false);
    }
  }

  return <main className="os finance">
    <nav aria-label="Tài chính" className="finance-nav">
      {Object.entries(tabs).map(([id, label]) => <NavLink key={id} to={"/finance/" + id}>{label}</NavLink>)}
    </nav>
    <header className="os__header">
      <h2 className="os__title">{tabs[tab]}</h2>
      {!editing && <div className="finance-actions">
        <button type="button" disabled={saving} onClick={() => setRevision(n => n + 1)}>Làm mới</button>
        {tab !== "profit" && <button type="button" disabled={saving} className="finance-primary"
          onClick={() => edit({})}>{tab === "batch" ? "Thêm lần nhập" : "Thêm mới"}</button>}
      </div>}
    </header>
    <p className="finance-hint">{hints[tab]}</p>
    {editing ? <EntryForm key={editing.id || "new"} kind={editing.kind || tab} entry={editing}
      saving={saving} error={error} onClose={() => edit(null)} onSave={change} /> :
      <>
        <StatisticsFilters filters={filters} />
        {error && <div className="os__error" role="alert">{error}</div>}
        {notice && <div role="status">{notice}</div>}
        {!report && !error && <div role="status">Đang tải…</div>}
        {report && <>
          {tab === "profit" ? <Profit report={report} period={period} setPeriod={setPeriod} /> :
            <History tab={tab} report={report} saving={saving} onEdit={edit}
              onDelete={row => change(undefined, row)} />}
        </>}
      </>}
  </main>;
}

export default function Finance() {
  const { tab } = useParams();
  return Object.hasOwn(tabs, tab) ? <Ledger key={tab} tab={tab} /> : <Navigate to="/finance/profit" replace />;
}
