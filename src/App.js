import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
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
import InventoryStatistics from "./pages/InventoryStatistics";
import AdminChatDashboard from "./pages/AdminChatDashboard";
import ChangePassword from "./pages/ChangePassword";
import StaffList from "./pages/StaffList";
import StaffDetail from "./pages/StaffDetail";
import Reviews from "./pages/Reviews";
import GuestQR from "./pages/GuestQR";

function App() {
  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Admin routes - được bảo vệ */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <AdminLayout>
                <Dashboard />
              </AdminLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="/products"
          element={
            <PrivateRoute>
              <AdminLayout>
                <Products />
              </AdminLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="/products/add"
          element={
            <AdminLayout>
              <ProductAdd />
            </AdminLayout>
          }
        />
        <Route
          path="/categories"
          element={
            <AdminLayout>
              <Categories />
            </AdminLayout>
          }
        />
        <Route
          path="/origins"
          element={
            <AdminLayout>
              <Origins />
            </AdminLayout>
          }
        />
        <Route
          path="/packages"
          element={
            <AdminLayout>
              <Packages />
            </AdminLayout>
          }
        />
        <Route
          path="/descriptions"
          element={
            <AdminLayout>
              <Descriptions />
            </AdminLayout>
          } />
        <Route path="/products/:id"
          element={
            <AdminLayout>
              <ProductDetail />
            </AdminLayout>
          } />
        <Route path="/products/edit/:id"
          element={
            <AdminLayout>
              <ProductEdit />
            </AdminLayout>
          } />

        <Route path="/customers"
          element={
            <AdminLayout>
              <CustomerList />
            </AdminLayout>
          } />
        <Route
          path="/chat"
          element={
            <PrivateRoute>
              <AdminLayout>
                <AdminChatDashboard />
              </AdminLayout>
            </PrivateRoute>
          }
        />

        <Route path="/admin/customers/:id"
          element={
            <AdminLayout>
              <CustomerDetail />
            </AdminLayout>

          } />
        <Route
          path="/orders"
          element={
            <PrivateRoute>
              <AdminLayout>
                <OrderList />
              </AdminLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/orders/:id"
          element={
            <PrivateRoute>
              <AdminLayout>
                <OrderDetail />
              </AdminLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="/statistics/products"
          element={
            <AdminLayout>
              <ProductStatistics />
            </AdminLayout>
          }
        />
        <Route
          path="/statistics/orders"
          element={
            <AdminLayout>
              <OrderStatistics />
            </AdminLayout>
          }
        />
        <Route
          path="/statistics/inventory"
          element={
            <AdminLayout>
              <InventoryStatistics />
            </AdminLayout>
          }
        />
        <Route
          path="/change-password"
          element={
            <AdminLayout>
              <ChangePassword />
            </AdminLayout>
          }
        />
        <Route
          path="/staff"
          element={
            <PrivateRoute requiredPermission="manage_staff">
              <AdminLayout>
                <StaffList />
              </AdminLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="/staff/:id"
          element={
            <PrivateRoute requiredPermission="manage_staff">
              <AdminLayout>
                <StaffDetail />
              </AdminLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="/reviews"
          element={
            <PrivateRoute>
              <AdminLayout>
                <Reviews />
              </AdminLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="/guest-qr"
          element={
            <PrivateRoute>
              <AdminLayout>
                <GuestQR />
              </AdminLayout>
            </PrivateRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
