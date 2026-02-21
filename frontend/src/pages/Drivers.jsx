import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './TablePages.css';

export default function Drivers() {
  const { api } = useAuth();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const q = statusFilter ? `?status=${statusFilter}` : '';
      const response = await api('/drivers' + q);
      if (!response.ok) {
        throw new Error('Failed to load drivers');
      }
      const data = await response.json();
      setList(data);
    } catch (error) {
      console.error('Load error:', error);
      alert('Failed to load drivers: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { setLoading(true); load(); }, [statusFilter]);

  const openCreate = () => setForm({
    name: '', employeeId: '', email: '', phone: '', licenseNumber: '', licenseCategory: 'van',
    licenseExpiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10), status: 'off_duty', safetyScore: 100,
  });
  const openEdit = (d) => {
    // Only copy editable fields, exclude relations and system fields
    setForm({
      id: d.id,
      name: d.name || '',
      employeeId: d.employeeId || '',
      email: d.email || '',
      phone: d.phone || '',
      licenseNumber: d.licenseNumber || '',
      licenseCategory: d.licenseCategory || 'van',
      licenseExpiryDate: d.licenseExpiryDate ? new Date(d.licenseExpiryDate).toISOString().slice(0, 10) : '',
      status: d.status || 'off_duty',
      safetyScore: d.safetyScore || 100,
    });
  };
  const closeForm = () => setForm(null);

  const save = async () => {
    if (!form) return;
    setSaving(true);
    try {
      if (form.id) {
        // When editing, only send updatable fields
        const updateBody = {
          name: form.name?.trim(),
          email: form.email?.trim() || null,
          phone: form.phone?.trim() || null,
          licenseNumber: form.licenseNumber?.trim(),
          licenseCategory: form.licenseCategory,
          licenseExpiryDate: form.licenseExpiryDate ? new Date(form.licenseExpiryDate) : undefined,
          status: form.status,
          safetyScore: form.safetyScore ? Number(form.safetyScore) : 100,
        };
        
        // Remove undefined/null values
        Object.keys(updateBody).forEach(key => {
          if (updateBody[key] === undefined || updateBody[key] === '') {
            delete updateBody[key];
          }
        });
        
        console.log('Sending update:', updateBody);
        
        const response = await api(`/drivers/${form.id}`, { 
          method: 'PATCH', 
          body: JSON.stringify(updateBody) 
        });
        
        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to update driver');
        }
      } else {
        // Creating new driver
        const createBody = {
          name: form.name?.trim(),
          employeeId: form.employeeId?.trim(),
          email: form.email?.trim() || null,
          phone: form.phone?.trim() || null,
          licenseNumber: form.licenseNumber?.trim(),
          licenseCategory: form.licenseCategory,
          licenseExpiryDate: form.licenseExpiryDate ? new Date(form.licenseExpiryDate) : new Date(),
          status: form.status || 'off_duty',
          safetyScore: form.safetyScore ? Number(form.safetyScore) : 100,
        };
        
        const response = await api('/drivers', { 
          method: 'POST', 
          body: JSON.stringify(createBody) 
        });
        
        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to create driver');
        }
      }
      
      closeForm();
      load(); // Reload the list to show changes
    } catch (error) {
      console.error('Save error:', error);
      alert('Failed to save: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const licenseValid = (d) => d.licenseExpiryDate && new Date(d.licenseExpiryDate) > new Date();

  return (
    <div className="table-page">
      <div className="page-header">
        <h1 className="page-title">Drivers</h1>
        <button type="button" className="btn btn--primary" onClick={openCreate}>Add Driver</button>
      </div>
      <div className="filters">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          <option value="on_duty">On Duty</option>
          <option value="off_duty">Off Duty</option>
          <option value="on_trip">On Trip</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>
      {loading ? (
        <p className="page-message">Loading…</p>
      ) : (
        <div className="table-wrap card">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Employee ID</th>
                <th>License</th>
                <th>Category</th>
                <th>Expiry</th>
                <th>Valid</th>
                <th>Status</th>
                <th>Safety</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {list.map((d) => (
                <tr key={d.id}>
                  <td>{d.name}</td>
                  <td>{d.employeeId}</td>
                  <td>{d.licenseNumber}</td>
                  <td>{d.licenseCategory}</td>
                  <td>{d.licenseExpiryDate?.slice(0, 10)}</td>
                  <td>{licenseValid(d) ? '✓' : '✗'}</td>
                  <td><span className={`pill pill--${d.status}`}>{d.status.replace('_', ' ')}</span></td>
                  <td>{d.safetyScore}</td>
                  <td><button type="button" className="btn btn--secondary" onClick={() => openEdit(d)}>Edit</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {form && (
        <div className="modal-overlay" onClick={closeForm}>
          <div className="modal card" onClick={(e) => e.stopPropagation()}>
            <h2>{form.id ? 'Edit Driver' : 'Add Driver'}</h2>
            <div className="form-group">
              <label>Name</label>
              <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Employee ID</label>
              <input value={form.employeeId} onChange={(e) => setForm((f) => ({ ...f, employeeId: e.target.value }))} disabled={!!form.id} />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={form.email || ''} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input value={form.phone || ''} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>License Number</label>
              <input value={form.licenseNumber} onChange={(e) => setForm((f) => ({ ...f, licenseNumber: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>License Category</label>
              <select value={form.licenseCategory} onChange={(e) => setForm((f) => ({ ...f, licenseCategory: e.target.value }))}>
                <option value="truck">Truck</option>
                <option value="van">Van</option>
                <option value="bike">Bike</option>
                <option value="all">All</option>
              </select>
            </div>
            <div className="form-group">
              <label>License Expiry</label>
              <input type="date" value={form.licenseExpiryDate || ''} onChange={(e) => setForm((f) => ({ ...f, licenseExpiryDate: e.target.value }))} />
            </div>
            {form.id && (
              <div className="form-group">
                <label>Status</label>
                <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
                  <option value="on_duty">On Duty</option>
                  <option value="off_duty">Off Duty</option>
                  <option value="on_trip">On Trip</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            )}
            <div className="form-group">
              <label>Safety Score</label>
              <input type="number" min="0" max="100" value={form.safetyScore} onChange={(e) => setForm((f) => ({ ...f, safetyScore: +e.target.value }))} />
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn--primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
              <button type="button" className="btn btn--secondary" onClick={closeForm}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
