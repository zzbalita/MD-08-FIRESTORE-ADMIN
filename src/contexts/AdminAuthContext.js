import React, { createContext, useContext, useState } from 'react';
import axios from 'axios';

const AdminAuthContext = createContext();

export const AdminAuthProvider = ({ children }) => {
  // Read storage synchronously so pages fetching on mount already have the token.
  const [adminToken, setAdminToken] = useState(() => {
    const stored = localStorage.getItem('adminToken');
    if (stored) axios.defaults.headers.common['Authorization'] = `Bearer ${stored}`;
    return stored;
  });
  const [adminInfo, setAdminInfo] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('adminInfo')) || null;
    } catch {
      return null;
    }
  });

  const login = (token, adminData) => {
    setAdminToken(token);
    setAdminInfo(adminData);
    localStorage.setItem('adminToken', token);
    localStorage.setItem('adminInfo', JSON.stringify(adminData));

    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  };

  const logout = () => {
    setAdminToken(null);
    setAdminInfo(null);
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminInfo');

    delete axios.defaults.headers.common['Authorization'];
  };

  return (
    <AdminAuthContext.Provider value={{ adminToken, adminInfo, login, logout }}>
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
