import React, { createContext, useContext, useLayoutEffect, useState } from 'react';
import axios from 'axios';
import { BASE_URL } from '../config';

const AdminAuthContext = createContext();

// Only used to schedule logout. The API validates the signature and permissions.
export function expiresAt(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { exp } = JSON.parse(atob(payload));
    return Number.isSafeInteger(exp) ? exp * 1000 : 0;
  } catch {
    return 0;
  }
}

function readSession() {
  const token = localStorage.getItem('adminToken');
  if (!token) return {};
  if (expiresAt(token) <= Date.now()) return { sessionExpired: true };
  try {
    const info = JSON.parse(localStorage.getItem('adminInfo'));
    if (info?.role) return { adminToken: token, adminInfo: info };
  } catch {
    // Discard a partially written session.
  }
  return { sessionExpired: true };
}

function clearSession() {
  localStorage.removeItem('adminToken');
  localStorage.removeItem('adminInfo');
  delete axios.defaults.headers.common.Authorization;
}

export const AdminAuthProvider = ({ children }) => {
  const [session, setSession] = useState(readSession);
  const { adminToken, sessionExpired } = session;

  useLayoutEffect(() => {
    function sync(event) {
      if (event.key === 'adminToken' || event.key === 'adminInfo' || event.key === null) {
        setSession(readSession());
      }
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  useLayoutEffect(() => {
    if (!adminToken) {
      delete axios.defaults.headers.common.Authorization;
      if (sessionExpired && readSession().sessionExpired) clearSession();
      return;
    }
    const authorization = 'Bearer ' + adminToken;
    axios.defaults.headers.common.Authorization = authorization;
    const deadline = expiresAt(adminToken);
    function expire() {
      if (localStorage.getItem('adminToken') !== adminToken) return;
      clearSession();
      setSession({ sessionExpired: true });
    }
    let timer;
    function check() {
      clearTimeout(timer);
      const remaining = deadline - Date.now();
      if (remaining <= 0) expire();
      else timer = setTimeout(check, Math.min(remaining, 2147483647));
    }
    check();
    document.addEventListener('visibilitychange', check);
    window.addEventListener('pageshow', check);
    const interceptor = axios.interceptors.response.use(undefined, error => {
      const { config, response } = error;
      const invalid = response?.status === 401 ||
        (response?.status === 403 && /^Token không hợp lệ/i.test(response.data?.message || ''));
      if (invalid && config?.headers?.Authorization === authorization) {
        const url = new URL(config.url, config.baseURL || window.location.origin);
        if (url.origin === new URL(BASE_URL, window.location.origin).origin &&
            url.pathname !== '/api/admin/login') expire();
      }
      return Promise.reject(error);
    });
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('pageshow', check);
      axios.interceptors.response.eject(interceptor);
    };
  }, [adminToken, sessionExpired]);

  const login = (token, adminInfo) => {
    localStorage.setItem('adminInfo', JSON.stringify(adminInfo));
    localStorage.setItem('adminToken', token);
    setSession(readSession());
  };

  const logout = () => {
    clearSession();
    setSession({});
  };

  return (
    <AdminAuthContext.Provider value={{ ...session, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => useContext(AdminAuthContext);

// Helper functions for role checking
export const isAdmin = (adminInfo) => {
  return adminInfo?.role === 'admin' || adminInfo?.role === 'Admin';
};

export const isStaff = (adminInfo) => {
  return adminInfo?.role === 'staff' || adminInfo?.role === 'Staff';
};

export const hasPermission = (adminInfo, permission) => {
  if (!adminInfo) return false;
  
  // Admin has all permissions
  if (isAdmin(adminInfo)) return true;
  
  // Staff permissions - deny specific permissions
  if (isStaff(adminInfo)) {
    const deniedPermissions = ['manage_taxonomy', 'manage_staff', 'view_statistics', 'manage_finance'];
    return !deniedPermissions.includes(permission);
  }
  
  return false;
};
