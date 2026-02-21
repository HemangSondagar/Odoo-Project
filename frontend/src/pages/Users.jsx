import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './TablePages.css';

const ROLES = [
  { value: 'fleet_manager', label: 'Fleet Manager' },
  { value: 'dispatcher', label: 'Dispatcher' },
  { value: 'safety_officer', label: 'Safety Officer' },
  { value: 'financial_analyst', label: 'Financial Analyst' },
];

export default function Users() {
  const { api, user: currentUser, logout } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [changing, setChanging] = useState(null);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const res = await api('/auth/users');
      const data = await res.json();
      setUsers(data);
    } catch (error) {
      console.error('Failed to load users:', error);
      alert('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const changeRole = async (userId, newRole) => {
    if (!confirm(`Change role to ${newRole}? User will need to logout and login again.`)) return;
    
    try {
      setChanging(userId);
      const res = await api(`/auth/users/${userId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role: newRole }),
      });
      const updatedUser = await res.json();
      
      // Update local state
      setUsers(users.map(u => u.id === userId ? updatedUser : u));
      
      // If changing own role, logout
      if (userId === currentUser?.id) {
        alert('Your role has changed. Please login again.');
        logout();
      } else {
        alert('Role changed successfully!');
      }
    } catch (error) {
      const err = await error.json?.() || { error: error.message };
      alert('Failed to change role: ' + err.error);
    } finally {
      setChanging(null);
    }
  };

  return (
    <div className="table-page">
      <div className="page-header">
        <h1 className="page-title">User Management</h1>
        <button type="button" className="btn btn--secondary" onClick={loadUsers}>Refresh</button>
      </div>
      <p className="page-subtitle">Change user roles. Users need to logout and login again for changes to take effect.</p>
      
      {loading ? (
        <p className="page-message">Loading users…</p>
      ) : (
        <div className="table-wrap card">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Current Role</th>
                <th>Change To</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <span className={`pill pill--${u.role}`}>{u.role.replace('_', ' ')}</span>
                  </td>
                  <td>
                    <select
                      value={u.role}
                      onChange={(e) => changeRole(u.id, e.target.value)}
                      disabled={changing === u.id}
                      className="role-select"
                    >
                      {ROLES.map((r) => (
                        <option key={r.value} value={r.value}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    {changing === u.id ? (
                      <span>Changing...</span>
                    ) : (
                      <span className="text-muted">Select role above</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
