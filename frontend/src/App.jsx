import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Vehicles from './pages/Vehicles';
import Drivers from './pages/Drivers';
import Trips from './pages/Trips';
import Maintenance from './pages/Maintenance';
import Expenses from './pages/Expenses';
import Reports from './pages/Reports';
import Users from './pages/Users';
import DriverPerformance from './pages/DriverPerformance';
import FuelAnalytics from './pages/FuelAnalytics';
import GPSTracking from './pages/GPSTracking';
import Notifications from './pages/Notifications';
import BudgetTracking from './pages/BudgetTracking';
import { useAuth } from './context/AuthContext';

function PrivateRoute({ children }) {
  const { isAuth, loading } = useAuth();
  if (loading) return <div className="loading-screen">Loading…</div>;
  if (!isAuth) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <>
      <Toaster position="top-right" reverseOrder={false} />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="vehicles" element={<Vehicles />} />
          <Route path="drivers" element={<Drivers />} />
          <Route path="trips" element={<Trips />} />
          <Route path="maintenance" element={<Maintenance />} />
          <Route path="expenses" element={<Expenses />} />
          <Route path="reports" element={<Reports />} />
          <Route path="users" element={<Users />} />
          <Route path="driver-performance" element={<DriverPerformance />} />
          <Route path="fuel-analytics" element={<FuelAnalytics />} />
          <Route path="gps-tracking" element={<GPSTracking />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="budget-tracking" element={<BudgetTracking />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
