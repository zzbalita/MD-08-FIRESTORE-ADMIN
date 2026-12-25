import { NavLink } from "react-router-dom";
import {
  FaCalculator, FaChartPie, FaBoxOpen, FaTags, FaClipboardList, FaUsers, FaKey,
  FaShoppingBag, FaTextHeight, FaAlignLeft, FaChevronDown, FaChevronRight,
  FaComments, FaUserTie, FaStar, FaQrcode, FaTimes, FaSignOutAlt
} from "react-icons/fa";
import { useState } from "react";
import "./Sidebar.css";
import { STORE_ADMIN_TITLE, STORE_STAFF_TITLE } from "../config/storeLabels";
import { LABEL_ORIGIN, LABEL_PACKAGE } from "../config/storeLabels";
import { useAdminAuth, isAdmin, isStaff } from "../contexts/AdminAuthContext";

export default function Sidebar({ onClose }) {
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const [expensesOpen, setExpensesOpen] = useState(false);
  const { adminInfo } = useAdminAuth();
  const userIsAdmin = isAdmin(adminInfo);
  const userIsStaff = isStaff(adminInfo);

  const handleLogout = () => {
    if (window.confirm("Bạn có chắc chắn muốn đăng xuất không?")) {
      localStorage.removeItem("adminToken");
      localStorage.removeItem("adminInfo");
      window.location.href = "/login";
    }
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2 className="logo">{userIsStaff ? STORE_STAFF_TITLE : STORE_ADMIN_TITLE}</h2>
        {onClose && (
          <button type="button" className="sidebar-close-btn" onClick={onClose} aria-label="Đóng menu">
            <FaTimes />
          </button>
        )}
      </div>

      <nav className="nav-links">
        {/* Menu cha: Bảng điều khiển - Only show for Admin */}
        {userIsAdmin && (
          <>
            <div
              className="menu-parent"
              onClick={() => setIsDashboardOpen(!isDashboardOpen)}
            >
              <FaChartPie className="icon" />
              <span style={{ flex: 1 }}>Bảng điều khiển</span>
              {isDashboardOpen ? (
                <FaChevronDown className="arrow-icon" />
              ) : (
                <FaChevronRight className="arrow-icon" />
              )}
            </div>

            {isDashboardOpen && (
              <div className="submenu">
                <NavLink to="/statistics/products">Thống kê sản phẩm</NavLink>
                <NavLink to="/statistics/inventory">Thống kê tồn kho</NavLink>
                <NavLink to="/statistics/orders">Doanh thu & Đơn hàng</NavLink>
                <NavLink to="/statistics/staff-revenue">Doanh thu theo nhân viên</NavLink>
                <NavLink to="/finance/profit">Thống kê lợi nhuận</NavLink>
              </div>
            )}
          </>
        )}

        {userIsAdmin && (
          <>
            <button type="button" className="menu-parent expense-menu" aria-expanded={expensesOpen}
              onClick={() => setExpensesOpen(open => !open)}>
              <FaCalculator className="icon" />
              <span style={{ flex: 1 }}>Quản lý chi phí</span>
              {expensesOpen ? <FaChevronDown className="arrow-icon" /> : <FaChevronRight className="arrow-icon" />}
            </button>
            {expensesOpen && (
              <div className="submenu">
                <NavLink to="/finance/batch">Nhập heo</NavLink>
                <NavLink to="/finance/labor">Chi phí nhân công</NavLink>
                <NavLink to="/finance/tax">Chi phí thuế</NavLink>
                <NavLink to="/finance/operating">Chi phí khác</NavLink>
              </div>
            )}
          </>
        )}

        {/* Các menu khác */}
        <NavLink to="/products"><FaBoxOpen className="icon" /> Sản phẩm</NavLink>
        
        {/* Taxonomy menus - Admin only */}
        {userIsAdmin && (
          <>
            <NavLink to="/categories"><FaTags className="icon" /> Danh mục</NavLink>
            <NavLink to="/descriptions"><FaAlignLeft className="icon" /> Mô tả</NavLink>
            <NavLink to="/origins"><FaShoppingBag className="icon" /> {LABEL_ORIGIN}</NavLink>
            <NavLink to="/packages"><FaTextHeight className="icon" /> {LABEL_PACKAGE}</NavLink>
          </>
        )}
        
        <NavLink to="/orders"><FaClipboardList className="icon" /> Đơn hàng</NavLink>
        <NavLink to="/customers"><FaUsers className="icon" /> Khách hàng</NavLink>
        <NavLink to="/reviews"><FaStar className="icon" /> Đánh giá</NavLink>
        <NavLink to="/chat"><FaComments className="icon" /> Chăm sóc khách hàng</NavLink>
        <NavLink to="/guest-qr"><FaQrcode className="icon" /> Mã QR tại quầy</NavLink>
        
        {/* Staff management - Admin only */}
        {userIsAdmin && (
          <NavLink to="/staff"><FaUserTie className="icon" /> Nhân viên</NavLink>
        )}
      </nav>

      {/* Khu vực tài khoản & cài đặt ở cuối thanh bên */}
      <div className="sidebar-footer">
        {adminInfo && (
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">
              {(adminInfo.name || adminInfo.username || "A").charAt(0).toUpperCase()}
            </div>
            <div className="sidebar-user-meta">
              <div className="sidebar-user-name">
                {adminInfo.name || adminInfo.username || "Tài khoản"}
              </div>
              <div className="sidebar-user-role">
                {userIsStaff ? "Nhân viên" : "Quản trị viên"}
              </div>
            </div>
          </div>
        )}

        <div className="sidebar-footer-actions">
          <NavLink to="/change-password" className="sidebar-settings-link">
            <FaKey className="icon" />
            <span>Đổi mật khẩu</span>
          </NavLink>
          <button
            type="button"
            onClick={handleLogout}
            className="sidebar-logout-btn"
          >
            <FaSignOutAlt className="icon" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </div>
    </div>
  );
}
