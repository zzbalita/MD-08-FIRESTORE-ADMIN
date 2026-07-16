import React, { useState, useEffect } from "react";
import "./StyleWeb/Category.css";
import axios from "axios";
import { BASE_URL } from "../config";
import { LABEL_PACKAGE } from "../config/storeLabels";

export default function Packages() {
  const [packages, setPackages] = useState([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editedName, setEditedName] = useState("");

  const fetchPackages = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/packages`);
      setPackages(res.data);
    } catch (err) {
      setMessage(`Không thể tải ${LABEL_PACKAGE.toLowerCase()}`);
    }
  };

  const handleAdd = async () => {
    if (!name.trim()) {
      setMessage(`⚠️ Vui lòng nhập ${LABEL_PACKAGE.toLowerCase()} (VD: 500g, 1kg).`);
      return;
    }

    try {
      await axios.post(`${BASE_URL}/api/packages`, { name });
      setName("");
      setMessage("✅ Thêm thành công!");
      fetchPackages();
    } catch (err) {
      setMessage(err.response?.data?.message || "Lỗi khi thêm");
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(`Bạn có chắc muốn xoá ${LABEL_PACKAGE.toLowerCase()} này?`);
    if (!confirmDelete) return;

    try {
      await axios.delete(`${BASE_URL}/api/packages/${id}`);
      fetchPackages();
    } catch (err) {
      alert("Không thể xoá!");
    }
  };

  const handleUpdate = async (id) => {
    if (!editedName.trim()) {
      setMessage(`${LABEL_PACKAGE} không được để trống.`);
      return;
    }

    try {
      await axios.put(`${BASE_URL}/api/packages/${id}`, { name: editedName });
      setEditingId(null);
      setMessage("✅ Cập nhật thành công!");
      fetchPackages();
    } catch (err) {
      setMessage("❌ Không thể cập nhật.");
    }
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  return (
    <div className="category-container">
      <h2>Quản lý {LABEL_PACKAGE.toLowerCase()} bán</h2>
      <p style={{ marginBottom: 12, opacity: 0.85 }}>
        Mỗi phần thịt bán ra: 500g, 1kg, 1.5kg… Khách chọn khi đặt.
      </p>

      <div className="category-header">
        <input
          type="text"
          placeholder="VD: 500g, 1kg, 2kg"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button className="save-btn" onClick={handleAdd}>Thêm</button>
      </div>

      {message && <div className="message-box">{message}</div>}

      <table className="category-table">
        <thead>
          <tr>
            <th>STT</th>
            <th>{LABEL_PACKAGE}</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {packages.map((pkg, index) => (
            <tr key={pkg._id} className={index % 2 === 0 ? "even-row" : ""}>
              <td>{index + 1}</td>
              <td>
                {editingId === pkg._id ? (
                  <input
                    value={editedName}
                    onChange={(e) => setEditedName(e.target.value)}
                  />
                ) : (
                  pkg.name
                )}
              </td>
              <td>
                {editingId === pkg._id ? (
                  <>
                    <button className="save-btn" onClick={() => handleUpdate(pkg._id)}>Lưu</button>
                    <button className="cancel-btn" onClick={() => setEditingId(null)}>Hủy</button>
                  </>
                ) : (
                  <>
                    <button className="edit-btn" onClick={() => {
                      setEditingId(pkg._id);
                      setEditedName(pkg.name);
                    }}>✏️</button>
                    <button className="delete-btn" onClick={() => handleDelete(pkg._id)}>🗑️</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="pagination">
        <button disabled>Trang 1/1</button>
        <button className="next-btn" disabled>Trang sau</button>
      </div>
    </div>
  );
}
