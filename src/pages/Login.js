import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./StyleWeb/Login.css";
import { BASE_URL } from "../config";
import { useAdminAuth, isAdmin } from '../contexts/AdminAuthContext';

export default function Login() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const { login, sessionExpired } = useAdminAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${BASE_URL}/api/admin/login`, {
        phone,
        password,
      });

      const token = res.data.token;
      const adminInfo = res.data.admin;

      login(token, adminInfo);

      // Redirect based on role
      if (isAdmin(adminInfo)) {
        navigate("/statistics/products");
      } else {
        navigate("/products");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Sai số điện thoại hoặc mật khẩu");
    }
  };

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={handleLogin}>
        <h2>Đăng nhập</h2>
        {sessionExpired && (
          <p role="alert" className="login-session-notice">
            Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.
          </p>
        )}

        <div className="input-group">
          <label>Số điện thoại</label>
          <input
            type="text"
            placeholder="Nhập số điện thoại"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        <div className="input-group">
          <label>Mật khẩu</label>
          <input
            type="password"
            placeholder="Nhập mật khẩu"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button type="submit" className="login-button">
          Đăng nhập
        </button>
      </form>
    </div>
  );
}
