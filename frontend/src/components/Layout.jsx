import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavItems = () => {
    const role = user?.role;
    const allNav = [
      { to: '/dashboard', label: '📡 Dashboard', roles: ['fleet_manager', 'dispatcher', 'safety_officer', 'financial_analyst'] },
      { to: '/vehicles', label: '🚐 Vehicles', roles: ['fleet_manager', 'dispatcher', 'safety_officer', 'financial_analyst'] },
      { to: '/drivers', label: '👥 Drivers', roles: ['fleet_manager', 'dispatcher', 'safety_officer'] },
      { to: '/trips', label: '📍 Trips', roles: ['fleet_manager', 'dispatcher'] },
      { to: '/driver-performance', label: '🏆 Performance', roles: ['fleet_manager', 'safety_officer'] },
      { to: '/fuel-analytics', label: '⛽ Fuel Analytics', roles: ['fleet_manager', 'financial_analyst'] },
      { to: '/gps-tracking', label: '🗺️ GPS Tracking', roles: ['fleet_manager', 'dispatcher'] },
      { to: '/maintenance', label: '⚙️ Maintenance', roles: ['fleet_manager'] },
      { to: '/expenses', label: '💰 Expenses', roles: ['fleet_manager', 'financial_analyst'] },
      { to: '/budget-tracking', label: '💳 Budget', roles: ['fleet_manager', 'financial_analyst'] },
      { to: '/reports', label: '📊 Reports', roles: ['fleet_manager', 'financial_analyst', 'safety_officer'] },
      { to: '/notifications', label: '🔔 Alerts', roles: ['fleet_manager', 'dispatcher', 'safety_officer', 'financial_analyst'] },
      { to: '/users', label: '👤 Users', roles: ['fleet_manager'] },
    ];
    return allNav.filter(item => !role || item.roles.includes(role));
  };

  return (
    <div className="layout">
      <header className="layout-header">
        <div className="layout-brand">
          <span className="layout-logo">FleetFlow</span>
          <span className="layout-role">{user?.role?.replace('_', ' ')}</span>
        </div>
        <nav className="layout-nav">
          {getNavItems().map(({ to, label }) => (
            <NavLink key={to} to={to} className={({ isActive }) => 'layout-link' + (isActive ? ' active' : '')}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="layout-user">
          <span>{user?.name || user?.email}</span>
          <button type="button" className="btn btn--secondary" onClick={handleLogout}>Logout</button>
        </div>
      </header>
      <main className="layout-main">
        <Outlet />
      </main>
    </div>
  );
}
