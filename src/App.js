import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import OrderAlerts from "./components/OrderAlerts";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import AdminLayout from "./layouts/AdminLayout";
import PrivateRoute from "./components/PrivateRoute";
import ProductAdd from "./pages/ProductAdd";
import Categories from "./pages/Categories";
import Origins from "./pages/Origins";
import Packages from "./pages/Packages";
import Descriptions from "./pages/Descriptions";
import ProductDetail from "./pages/ProductDetail";
import ProductEdit from "./pages/ProductEdit";
import ForgotPassword from "./pages/ForgotPassword";
import CustomerList from "./pages/CustomerList";
import CustomerDetail from "./pages/CustomerDetail";
import OrderList from "./pages/Orders";
import OrderDetail from "./pages/OrderDetail";
import ProductStatistics from "./pages/ProductStatistics";
import OrderStatistics from "./pages/OrderStatistics";
import Finance from "./pages/Finance";
import StaffRevenue from "./pages/StaffRevenue";
import InventoryStatistics from "./pages/InventoryStatistics";
import AdminChatDashboard from "./pages/AdminChatDashboard";
import ChangePassword from "./pages/ChangePassword";
import StaffList from "./pages/StaffList";
import StaffDetail from "./pages/StaffDetail";
import Reviews from "./pages/Reviews";
import GuestQR from "./pages/GuestQR";

// Every dashboard page requires login; `permission` matches hasPermission() in AdminAuthContext.
const dashboardRoutes = [
  { path: "/dashboard", element: <Dashboard /> },
  { path: "/products", element: <Products /> },
  { path: "/products/add", element: <ProductAdd /> },
  { path: "/products/:id", element: <ProductDetail /> },
  { path: "/products/edit/:id", element: <ProductEdit /> },
  { path: "/categories", element: <Categories />, permission: "manage_taxonomy" },
  { path: "/origins", element: <Origins />, permission: "manage_taxonomy" },
  { path: "/packages", element: <Packages />, permission: "manage_taxonomy" },
  { path: "/descriptions", element: <Descriptions />, permission: "manage_taxonomy" },
  { path: "/customers", element: <CustomerList /> },
  { path: "/admin/customers/:id", element: <CustomerDetail /> },
  { path: "/orders", element: <OrderList /> },
  { path: "/admin/orders/:id", element: <OrderDetail /> },
  { path: "/statistics/products", element: <ProductStatistics />, permission: "view_statistics" },
  { path: "/statistics/orders", element: <OrderStatistics />, permission: "view_statistics" },
  { path: "/finance/:tab", element: <Finance />, permission: "manage_finance" },
  { path: "/statistics/staff-revenue", element: <StaffRevenue />, permission: "view_statistics" },
  { path: "/statistics/inventory", element: <InventoryStatistics />, permission: "view_statistics" },
  { path: "/chat", element: <AdminChatDashboard /> },
  { path: "/change-password", element: <ChangePassword /> },
  { path: "/forgot-password", element: <ForgotPassword />, permission: "manage_staff" },
  { path: "/staff", element: <StaffList />, permission: "manage_staff" },
  { path: "/staff/register", element: <Register />, permission: "manage_staff" },
  { path: "/staff/:id", element: <StaffDetail />, permission: "manage_staff" },
  { path: "/reviews", element: <Reviews /> },
  { path: "/guest-qr", element: <GuestQR /> },
];

function App() {
  return (
    <Router>
      <OrderAlerts />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />

        {dashboardRoutes.map(({ path, element, permission }) => (
          <Route
            key={path}
            path={path}
            element={
              <PrivateRoute requiredPermission={permission}>
                <AdminLayout>{element}</AdminLayout>
              </PrivateRoute>
            }
          />
        ))}
      </Routes>
    </Router>
  );
}

export default App;
