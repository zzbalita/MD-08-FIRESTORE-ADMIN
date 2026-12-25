import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { BASE_URL } from "../config";
import { useAdminAuth } from "../contexts/AdminAuthContext";
import { StatisticsContext } from "../layouts/AdminLayout";
import StatisticsFilters, { fmtVnd, useStatisticsRange } from "../components/StatisticsFilters";
import "./StyleWeb/OrderStatistics.css";

export default function StaffRevenue() {
  const { adminToken } = useAdminAuth();
  const { refreshKey, triggerRefreshStatistics } = useContext(StatisticsContext);
  const filters = useStatisticsRange("all");
  const { from, to } = filters;
  const [staff, setStaff] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setStaff(null);
    setError("");
    axios.get(`${BASE_URL}/api/admin/statistics/staff-revenue`, {
      params: { from, to },
      headers: { Authorization: `Bearer ${adminToken}` },
      signal: controller.signal,
    }).then(({ data }) => {
      if (!controller.signal.aborted) setStaff(data.staff);
    }).catch(err => {
      if (!controller.signal.aborted) {
        setError(err.response?.data?.message || "Không thể tải doanh thu theo nhân viên.");
      }
    });
    return () => controller.abort();
  }, [from, to, adminToken, refreshKey]);

  const total = (key) => staff.reduce((sum, row) => sum + row[key], 0);

  return (
    <div className="os">
      <header className="os__header">
        <div>
          <h2 className="os__title">Doanh thu theo nhân viên</h2>
          <p className="os__subtitle">
            Doanh thu và số đơn đã giao tính theo ngày giao hoặc nhận tại quầy, giờ Việt Nam (UTC+7).
          </p>
        </div>
        <button type="button" className="os__chip" onClick={triggerRefreshStatistics}>
          Làm mới
        </button>
      </header>
      <StatisticsFilters filters={filters} />
      {error ? (
        <div className="os__error" role="alert">{error}</div>
      ) : !staff ? (
        <div className="os__panel" role="status">Đang tải doanh thu…</div>
      ) : (
        <>
          <section className="os__kpis">
            <article className="os__kpi os__kpi--blue">
              <span className="os__kpi-label">Doanh thu của nhân viên</span>
              <strong className="os__kpi-value">{fmtVnd(total("revenue"))}</strong>
            </article>
            <article className="os__kpi os__kpi--violet">
              <span className="os__kpi-label">Đơn xử lý theo ngày tạo</span>
              <strong className="os__kpi-value">{total("handled")}</strong>
            </article>
            <article className="os__kpi os__kpi--green">
              <span className="os__kpi-label">Đơn đã giao</span>
              <strong className="os__kpi-value">{total("delivered")}</strong>
            </article>
          </section>
          <section className="os__panel">
            <h3 className="os__panel-title">Chi tiết theo nhân viên</h3>
            <div className="os__table-wrap">
              <table className="os__table" aria-label="Doanh thu theo nhân viên">
                <thead>
                  <tr>
                    <th>Mã NV</th>
                    <th>Nhân viên</th>
                    <th className="os__num">Xử lý theo ngày tạo</th>
                    <th className="os__num">Đã giao</th>
                    <th className="os__num">Doanh thu</th>
                  </tr>
                </thead>
                <tbody>
                  {staff.map(row => (
                    <tr key={row.id}>
                      <td>{row.code || row.id.slice(-8)}</td>
                      <td>{row.name || "Nhân viên"}</td>
                      <td className="os__num">{row.handled}</td>
                      <td className="os__num">{row.delivered}</td>
                      <td className="os__num"><strong>{fmtVnd(row.revenue)}</strong></td>
                    </tr>
                  ))}
                  {!staff.length && (
                    <tr><td colSpan={5} className="os__empty-cell">Chưa có nhân viên.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <p className="os__subtitle">
              Đơn tạo trước kỳ này nhưng giao trong kỳ vẫn được tính doanh thu.
              Với đơn cũ chưa lưu ngày giao, báo cáo dùng ngày cập nhật cuối.
              Chỉ tính đơn do nhân viên xử lý.
            </p>
          </section>
        </>
      )}
    </div>
  );
}
