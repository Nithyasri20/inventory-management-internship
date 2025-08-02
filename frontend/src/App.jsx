import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import UserManagement from './components/Dashboard/UserManagement';
import ProductManagement from './components/Dashboard/ProductManagement';
import CategoryManagement from './components/Dashboard/CategoryManagement';
import InventoryOverview from './components/Dashboard/InventoryOverview';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import SignUp from './components/Auth/SignUp';
import Login from './components/Auth/Login';
import Layout from './components/Dashboard/Layout';
import AdminDashboard from './components/Dashboard/AdminDashboard';
import StaffDashboard from './components/Dashboard/StaffDashboard';
import UserDashboard from './components/Dashboard/UserDashboard';
import InventoryManagement from './components/Dashboard/InventoryManagement';
import OrderProcessing from './components/Dashboard/OrderProcessing';
import Reports from './components/Dashboard/sections/Reports';
import Analytics from './components/Dashboard/Analytics';
import Settings from './components/Dashboard/sections/Settings';
import Sales from './components/Dashboard/sections/Sales';
import NewSale from './components/Dashboard/sections/NewSale';
import EditSale from './components/Dashboard/sections/EditSale';
import Profile from './components/Dashboard/sections/Profile';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#f50057',
    },
    background: {
      default: '#f5f5f5',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 500,
      color: 'rgba(0, 0, 0, 0.87)',
    },
  },
});

const PrivateRoute = ({ children, role }) => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  // If no token, redirect to login
  if (!token) {
    return <Navigate to="/login" />;
  }

  // If role is specified and doesn't match (case-insensitive), redirect to login
  // Convert role to lowercase for comparison
  if (role && user.role?.toLowerCase() !== role.toLowerCase()) {
    return <Navigate to="/login" />;
  }

  return children;
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true
      }}>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/dashboard/admin"
            element={
              <PrivateRoute role="ADMIN">
                <AdminDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <PrivateRoute role="ADMIN">
                <Layout role="ADMIN">
                  <UserManagement />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/products"
            element={
              <PrivateRoute role="ADMIN">
                <Layout role="ADMIN">
                  <ProductManagement />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <PrivateRoute role="ADMIN">
                <Layout role="ADMIN">
                  <Settings />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/inventory"
            element={
              <PrivateRoute role="ADMIN">
                <Layout role="ADMIN">
                  <InventoryOverview />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <PrivateRoute role="ADMIN">
                <Layout role="ADMIN">
                  <Analytics />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/categories"
            element={
              <PrivateRoute role="ADMIN">
                <Layout role="ADMIN">
                  <CategoryManagement />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/staff/dashboard"
            element={
              <PrivateRoute role="STAFF">
                <StaffDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/dashboard/user"
            element={
              <PrivateRoute role="USER">
                <Layout role="USER">
                  <UserDashboard />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <PrivateRoute role="USER">
                <Layout role="USER">
                  <Profile />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/staff/inventory"
            element={
              <PrivateRoute role="STAFF">
                <InventoryManagement />
              </PrivateRoute>
            }
          />
          <Route
            path="/staff/orders"
            element={
              <PrivateRoute role="STAFF">
                <OrderProcessing />
              </PrivateRoute>
            }
          />
          <Route
            path="/staff/sales"
            element={
              <PrivateRoute role="STAFF">
                <Sales />
              </PrivateRoute>
            }
          />
          <Route
            path="/staff/sales/new"
            element={
              <PrivateRoute role="STAFF">
                <NewSale />
              </PrivateRoute>
            }
          />
          <Route
            path="/staff/sales/:id/edit"
            element={
              <PrivateRoute role="STAFF">
                <EditSale />
              </PrivateRoute>
            }
          />
          <Route
            path="/staff/reports"
            element={
              <PrivateRoute role="STAFF">
                <Reports />
              </PrivateRoute>
            }
          />
          <Route
            path="/staff/settings"
            element={
              <PrivateRoute role="STAFF">
                <Settings />
              </PrivateRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <PrivateRoute role="STAFF">
                <Profile />
              </PrivateRoute>
            }
          />
          <Route
            path="/staff/profile"
            element={
              <PrivateRoute role="STAFF">
                <Profile />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <PrivateRoute role="ADMIN">
                <Layout>
                  <AdminDashboard />
                </Layout>
              </PrivateRoute>
            }
          />
          
          {/* User Dashboard Route */}
          <Route
            path="/user/dashboard"
            element={
              <PrivateRoute role="USER">
                <Layout>
                  <UserDashboard />
                </Layout>
              </PrivateRoute>
            }
          />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
