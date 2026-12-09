import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../config";
import "./StyleWeb/Register.css";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState(1);
  const navigate = useNavigate();

  const authHeaders = () => {
    const token = localStorage.getItem("adminToken");
    return token ? { Authorization: `Bearer ${token}` } : undefined;
  };

  const handleSendOTP = async () => {
    try {
      await axios.post(
        `${BASE_URL}/api/admin/send-otp`,
        { email },
        { headers: authHeaders() }
      );
      alert("✅ Mã OTP đã được gửi tới email!");
      setStep(2);
    } catch (err) {
      alert(err.response?.data?.message || "❌ Gửi OTP thất bại");
    }
  };

  const handleResetPassword = async () => {
    try {
      await axios.post(
        `${BASE_URL}/api/admin/reset-password`,
        {
          email,
          code: otp,
          newPassword,
        },
        { headers: authHeaders() }
      );
      alert("✅ Mật khẩu đã được đặt lại thành công!");
      navigate("/staff");
    } catch (err) {
      alert(err.response?.data?.message || "❌ Đặt lại mật khẩu thất bại");
    }
  };

  return (
    <div className="register-container">
      <form
        className="register-form"
        onSubmit={(e) => {
          e.preventDefault();
          step === 1 ? handleSendOTP() : handleResetPassword();
        }}
      >
        <h2>Đặt lại mật khẩu</h2>
        <p style={{ textAlign: "center", color: "#666", fontSize: "14px", marginBottom: "20px" }}>
          Gửi mã OTP qua email để đặt lại mật khẩu cho tài khoản quản trị hoặc nhân viên.
        </p>

        <div className="input-group">
          <label>Email</label>
          <input
            type="email"
            placeholder="Nhập email tài khoản"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        {step === 2 && (
          <>
            <div className="input-group">
              <label>Mã OTP</label>
              <input
                type="text"
                placeholder="Nhập mã OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label>Mật khẩu mới</label>
              <input
                type="password"
                placeholder="Nhập mật khẩu mới"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>
          </>
        )}

        <button type="submit" className="register-button">
          {step === 1 ? "Gửi mã xác nhận" : "Đặt lại mật khẩu"}
        </button>

        <div className="register-link">
          <button type="button" onClick={() => navigate("/staff")}>
            ← Quay lại danh sách nhân viên
          </button>
        </div>
      </form>
    </div>
  );
}
