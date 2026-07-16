import React, { useState, useEffect } from "react";
import axios from "axios";
import "./StyleWeb/Brand.css";
import { BASE_URL } from "../config";
import { LABEL_ORIGIN } from "../config/storeLabels";

export default function Origins() {
  const [origins, setOrigins] = useState([]);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  const fetchOrigins = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/origins`);
      setOrigins(res.data);
    } catch (err) {
      setMessage(`❌ Không thể tải ${LABEL_ORIGIN.toLowerCase()}.`);
    }
  };

  const handleAddOrUpdate = async () => {
    if (!name.trim()) {
      setMessage(`⚠️ Vui lòng nhập ${LABEL_ORIGIN.toLowerCase()}.`);
      return;
    }

    try {
      if (editingId) {
        await axios.put(`${BASE_URL}/api/origins/${editingId}`, { name });
        setMessage("✅ Cập nhật thành công!");
      } else {
        await axios.post(`${BASE_URL}/api/origins`, { name });
        setMessage("✅ Thêm thành công!");
      }

      setName("");
      setEditingId(null);
      fetchOrigins();
    } catch (err) {
      setMessage(`❌ Lỗi khi xử lý ${LABEL_ORIGIN.toLowerCase()}.`);
      console.error(err);
    }
  };

  const handleEdit = (origin) => {
    setName(origin.name);
    setEditingId(origin._id);
    setMessage("");
  };

  const handleCancelEdit = () => {
    setName("");
    setEditingId(null);
    setMessage("");
  };

  const handleDelete = async (id) => {
    const confirm = window.confirm(`Bạn có chắc muốn xóa ${LABEL_ORIGIN.toLowerCase()} này?`);
    if (!confirm) return;

    try {
      await axios.delete(`${BASE_URL}/api/origins/${id}`);
      setMessage("🗑️ Đã xoá.");
      fetchOrigins();
    } catch (err) {
      setMessage("❌ Không thể xoá.");
      console.error(err);
    }
  };

  useEffect(() => {
    fetchOrigins();
  }, []);

  return (
    <div className="brand-container">
      <h2>Quản lý {LABEL_ORIGIN.toLowerCase()}</h2>
      <p style={{ marginBottom: 12, opacity: 0.85 }}>
        Ghi nơi lấy heo: heo nhà nuôi, lò mổ địa phương, chợ đầu mối…
      </p>

      <div className="brand-header">
        <input
          type="text"
          placeholder="VD: Heo nhà nuôi, Lò mổ huyện"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button className="save-btn" onClick={handleAddOrUpdate}>
          {editingId ? "Lưu" : "Thêm"}
        </button>
        {editingId && (
          <button className="cancel-btn" onClick={handleCancelEdit}>Hủy</button>
        )}
      </div>

      {message && <div className="message-box">{message}</div>}

      <table className="brand-table">
        <thead>
          <tr>
            <th>STT</th>
            <th>{LABEL_ORIGIN}</th>
            <th>Slug</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {origins.map((origin, index) => (
            <tr key={origin._id} className={index % 2 === 0 ? "even-row" : ""}>
              <td>{index + 1}</td>
              <td>{origin.name}</td>
              <td>{origin.slug}</td>
              <td>
                <button className="edit-btn" onClick={() => handleEdit(origin)}>✏️</button>
                <button className="delete-btn" onClick={() => handleDelete(origin._id)}>🗑️</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
