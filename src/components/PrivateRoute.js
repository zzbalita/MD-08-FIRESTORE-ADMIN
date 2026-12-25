import { Navigate } from "react-router-dom";
import { useAdminAuth, hasPermission } from "../contexts/AdminAuthContext";

export default function PrivateRoute({ children, requiredPermission }) {
  const { adminToken, adminInfo } = useAdminAuth();

  if (!adminToken) {
    return <Navigate to="/login" replace />;
  }

  // If a specific permission is required, check it
  if (requiredPermission) {
    if (!hasPermission(adminInfo, requiredPermission)) {
      // Redirect to products page if no permission
      return <Navigate to="/products" />;
    }
  }

  // Has token -> show component
  return children;
}
