import { useState, useEffect, createContext } from "react";
import { useLocation } from "react-router-dom";
import { FaBars, FaTimes } from "react-icons/fa";
import Sidebar from "../components/Sidebar";
import { STORE_NAME } from "../config/storeLabels";
import "./AdminLayout.css";
import "../styles/responsive.css";

export const StatisticsContext = createContext();

const MOBILE_QUERY = "(max-width: 991px)";
const COLLAPSE_KEY = "adminSidebarCollapsed";

export default function AdminLayout({ children }) {
  const [refreshKey, setRefreshKey] = useState(0);
  const [isMobile, setIsMobile] = useState(() => window.matchMedia(MOBILE_QUERY).matches);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === "1");
  const location = useLocation();

  const triggerRefreshStatistics = () => {
    setRefreshKey(prev => prev + 1);
  };

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const onChange = (e) => {
      setIsMobile(e.matches);
      setMobileOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = isMobile && mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobile, mobileOpen]);

  const toggleMenu = () => {
    if (isMobile) {
      setMobileOpen(open => !open);
    } else {
      setCollapsed(prev => {
        localStorage.setItem(COLLAPSE_KEY, prev ? "0" : "1");
        return !prev;
      });
    }
  };

  const sidebarVisible = isMobile ? mobileOpen : !collapsed;
  const layoutClass = [
    "admin-layout",
    isMobile ? "is-mobile" : "is-desktop",
    sidebarVisible ? "sidebar-open" : "sidebar-closed",
  ].join(" ");

  return (
    <StatisticsContext.Provider value={{ refreshKey, triggerRefreshStatistics }}>
      <div className={layoutClass}>
        <Sidebar onClose={isMobile ? () => setMobileOpen(false) : undefined} />
        {isMobile && mobileOpen && (
          <div className="admin-overlay" onClick={() => setMobileOpen(false)} aria-hidden="true" />
        )}
        <div className="admin-main" style={{ backgroundImage: `url("/images/Bgr_web.jpg")` }}>
          <header className="admin-topbar">
            <button
              type="button"
              className="admin-menu-btn"
              onClick={toggleMenu}
              aria-label={sidebarVisible ? "Ẩn menu" : "Hiện menu"}
              aria-expanded={sidebarVisible}
            >
              {isMobile && mobileOpen ? <FaTimes /> : <FaBars />}
            </button>
            <span className="admin-topbar-title">{STORE_NAME}</span>
          </header>
          <main className="admin-content">{children}</main>
        </div>
      </div>
    </StatisticsContext.Provider>
  );
}
