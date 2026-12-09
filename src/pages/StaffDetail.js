import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { BASE_URL } from "../config";
import "./StyleWeb/Staff.css";

const STATUS_LABELS = {
  pending: "Chờ duyệt",
  active: "Đang hoạt động",
  disabled: "Đã khóa",
};

export default function StaffDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [staff, setStaff] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    username: "",
    password: "",
  });

  const fetchStaff = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("adminToken");
      const res = await axios.get(`${BASE_URL}/api/admin/staff/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      const s = res.data.staff;
      setStaff(s);
      setForm({
        name: s?.name || "",
        phone: s?.phone || "",
        email: s?.email || "",
        username: s?.username || "",
        password: "",
      });
    } catch (err) {
      setError(err.response?.data?.message || "Không thể tải thông tin nhân viên");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, [id]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = localStorage.getItem("adminToken");
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        username: form.username.trim(),
      };
      if (form.password.trim()) {
        payload.password = form.password;
      }
      const res = await axios.put(
        `${BASE_URL}/api/admin/staff/${id}`,
        payload,
        { headers: token ? { Authorization: `Bearer ${token}` } : undefined }
      );
      setStaff(res.data.staff);
      setForm((prev) => ({ ...prev, password: "" }));
      setEditing(false);
      alert(res.data?.message || "Cập nhật thông tin thành công");
    } catch (err) {
      alert(err.response?.data?.message || "Không thể cập nhật thông tin");
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (status) => {
    try {
      const token = localStorage.getItem("adminToken");
      await axios.put(
        `${BASE_URL}/api/admin/staff/${id}/status`,
        { status },
        { headers: token ? { Authorization: `Bearer ${token}` } : undefined }
      );
      await fetchStaff();
      alert("Cập nhật trạng thái thành công");
    } catch (err) {
      alert(err.response?.data?.message || "Không thể cập nhật trạng thái");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Bạn có chắc muốn xóa tài khoản nhân viên này?")) return;
    try {
      const token = localStorage.getItem("adminToken");
      await axios.delete(`${BASE_URL}/api/admin/staff/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      alert("Đã xóa tài khoản nhân viên");
      navigate("/staff");
    } catch (err) {
      alert(err.response?.data?.message || "Không thể xóa tài khoản");
    }
  };

  if (loading) return <div className="staff-loading">Đang tải...</div>;
  if (error) return <div className="staff-error">{error}</div>;
  if (!staff) return <div className="staff-error">Không tìm thấy nhân viên</div>;

  return (
    <div className="staff-detail-container">
      <button className="back-btn" onClick={() => navigate("/staff")}>
        ← Quay lại danh sách
      </button>

      <div className="staff-detail-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 style={{ margin: 0 }}>Thông tin nhân viên</h2>
          {!editing && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              style={{ padding: "8px 14px", borderRadius: 8, border: "none", background: "#2563eb", color: "#fff", cursor: "pointer", fontWeight: 600 }}
            >
              Chỉnh sửa
            </button>
          )}
        </div>

        <div className="staff-info-row">
          <span className="label">Mã nhân viên:</span>
          <span className="value"><strong>{staff.staffCode || staff.staff_code || "—"}</strong></span>
        </div>

        {editing ? (
          <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 12 }}>
            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 14 }}>
              Họ tên
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                style={{ padding: "8px 10px", borderRadius: 6, border: "1px solid #d1d5db" }}
              />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 14 }}>
              Số điện thoại
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
                style={{ padding: "8px 10px", borderRadius: 6, border: "1px solid #d1d5db" }}
              />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 14 }}>
              Email
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                style={{ padding: "8px 10px", borderRadius: 6, border: "1px solid #d1d5db" }}
              />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 14 }}>
              Tên đăng nhập
              <input
                type="text"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                style={{ padding: "8px 10px", borderRadius: 6, border: "1px solid #d1d5db" }}
              />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 14 }}>
              Mật khẩu mới (để trống nếu không đổi)
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Tối thiểu 6 ký tự"
                style={{ padding: "8px 10px", borderRadius: 6, border: "1px solid #d1d5db" }}
              />
            </label>
            <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
              <button
                type="submit"
                disabled={saving}
                style={{ padding: "8px 16px", borderRadius: 8, border: "none", background: "#16a34a", color: "#fff", cursor: "pointer", fontWeight: 600 }}
              >
                {saving ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setForm({
                    name: staff.name || "",
                    phone: staff.phone || "",
                    email: staff.email || "",
                    username: staff.username || "",
                    password: "",
                  });
                }}
                style={{ padding: "8px 16px", borderRadius: 8, border: "1px solid #d1d5db", background: "#fff", cursor: "pointer" }}
              >
                Hủy
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="staff-info-row">
              <span className="label">Họ tên:</span>
              <span className="value">{staff.name}</span>
            </div>

            <div className="staff-info-row">
              <span className="label">Số điện thoại:</span>
              <span className="value">{staff.phone}</span>
            </div>

            <div className="staff-info-row">
              <span className="label">Email:</span>
              <span className="value">{staff.email}</span>
            </div>

            <div className="staff-info-row">
              <span className="label">Tên đăng nhập:</span>
              <span className="value">{staff.username || "(Chưa có)"}</span>
            </div>

            <div className="staff-info-row">
              <span className="label">Trạng thái:</span>
              <span className={`status-badge status-${staff.status}`}>
                {STATUS_LABELS[staff.status] || staff.status}
              </span>
            </div>

            <div className="staff-info-row">
              <span className="label">Ngày đăng ký:</span>
              <span className="value">
                {staff.createdAt ? new Date(staff.createdAt).toLocaleString() : "N/A"}
              </span>
            </div>
          </>
        )}

        <div className="staff-actions-row">
          {staff.status !== "active" && (
            <button className="approve-btn" onClick={() => updateStatus("active")}>
              ✓ Duyệt tài khoản
            </button>
          )}
          {staff.status !== "disabled" && (
            <button className="disable-btn" onClick={() => updateStatus("disabled")}>
              🔒 Khóa tài khoản
            </button>
          )}
          <button className="danger" onClick={handleDelete}>
            🗑 Xóa tài khoản
          </button>
        </div>
      </div>
    </div>
  );
}

