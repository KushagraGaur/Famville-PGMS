import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import TenantDashboard from './pages/TenantDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';

// Tenant Pages
import TenantHome from './pages/tenant/TenantHome';
import OnboardingPage from './pages/tenant/OnboardingPage';
import TicketsPage from './pages/tenant/TicketsPage';
import CreateTicketPage from './pages/tenant/CreateTicketPage';
import WashingMachinePage from './pages/tenant/WashingMachinePage';
import ProfilePage from './pages/tenant/ProfilePage';

// Admin Pages
import AdminHome from './pages/admin/AdminHome';
import TenantsPage from './pages/admin/TenantsPage';
import TenantDetailPage from './pages/admin/TenantDetailPage';
import TicketsPageAdmin from './pages/admin/TicketsPage';
import SlotsPage from './pages/admin/SlotsPage';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          
          {/* Tenant Routes */}
          <Route path="/tenant" element={
            // <ProtectedRoute requiredRole="tenant">
              <TenantDashboard />
            // </ProtectedRoute>
          }>
            <Route index element={<TenantHome />} />
            <Route path="onboarding" element={<OnboardingPage />} />
            <Route path="tickets" element={<TicketsPage />} />
            <Route path="tickets/new" element={<CreateTicketPage />} />
            <Route path="slots" element={<WashingMachinePage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
          
          {/* Admin Routes */}
          <Route path="/admin" element={
            // <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            // </ProtectedRoute>
          }>
            <Route index element={<AdminHome />} />
            <Route path="tenants" element={<TenantsPage />} />
            <Route path="tenants/:id" element={<TenantDetailPage />} />
            <Route path="tickets" element={<TicketsPageAdmin />} />
            <Route path="slots" element={<SlotsPage />} />
          </Route>
          
          {/* Default Redirect */}
          <Route path="/" element={<Navigate to="/login" />} />
        </Routes>
        
        <ToastContainer position="top-right" autoClose={3000} />
      </div>
    </Router>
  );
}

export default App;