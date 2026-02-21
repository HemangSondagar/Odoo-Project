import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './TablePages.css';

export default function Vehicles() {
  const { api, user } = useAuth();
  const canEdit = user?.role === 'fleet_manager';
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ type: '', status: '', region: '' });
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    const q = new URLSearchParams();
    if (filter.type) q.set('type', filter.type);
    if (filter.status) q.set('status', filter.status);
    if (filter.region) q.set('region', filter.region);
    api('/vehicles?' + q.toString())
      .then((r) => r.json())
      .then(setList)
      .finally(() => setLoading(false));
  };

  useEffect(() => { setLoading(true); load(); }, [filter.type, filter.status, filter.region]);

  const openCreate = () => setForm({
    name: '', licensePlate: '', vehicleType: 'van', maxLoadCapacity: 500, odometer: 0, status: 'available', region: '',
  });
  const openEdit = (v) => setForm({ ...v });
  const closeForm = () => setForm(null);

  const save = async () => {
    if (!form) return;
    setSaving(true);
    try {
      const body = { ...form };
      
      if (form.id) {
        // When editing, remove fields that shouldn't be updated
        delete body.id;
        delete body.licensePlate; // License plate should not change (unique identifier)
        delete body.createdAt;
        delete body.updatedAt;
      }
      
      let response;
      if (form.id) {
        response = await api(`/vehicles/${form.id}`, {
          method: 'PATCH',
          body: JSON.stringify(body),
        });
        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to update vehicle');
        }
      } else {
        response = await api('/vehicles', {
          method: 'POST',
          body: JSON.stringify(body),
        });
        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to create vehicle');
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

  return (
    <div className="table-page">
      <div className="page-header">
        <h1 className="page-title">Vehicle Registry</h1>
        {canEdit && <button type="button" className="btn btn--primary" onClick={openCreate}>Add Vehicle</button>}
      </div>
      <div className="filters">
        <select value={filter.type} onChange={(e) => setFilter((f) => ({ ...f, type: e.target.value }))}>
          <option value="">All types</option>
          <option value="truck">Truck</option>
          <option value="van">Van</option>
          <option value="bike">Bike</option>
        </select>
        <select value={filter.status} onChange={(e) => setFilter((f) => ({ ...f, status: e.target.value }))}>
          <option value="">All statuses</option>
          <option value="available">Available</option>
          <option value="on_trip">On Trip</option>
          <option value="in_shop">In Shop</option>
          <option value="out_of_service">Out of Service</option>
        </select>
        <input
          placeholder="Region"
          value={filter.region}
          onChange={(e) => setFilter((f) => ({ ...f, region: e.target.value }))}
          className="filter-input"
        />
      </div>
      {loading ? (
        <p className="page-message">Loading…</p>
      ) : (
        <div className="table-wrap card">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>License Plate</th>
                <th>Type</th>
                <th>Max Load (kg)</th>
                <th>Odometer</th>
                <th>Status</th>
                <th>Region</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {list.map((v) => (
                <tr key={v.id}>
                  <td>{v.name}</td>
                  <td>{v.licensePlate}</td>
                  <td>{v.vehicleType}</td>
                  <td>{v.maxLoadCapacity}</td>
                  <td>{v.odometer}</td>
                  <td><span className={`pill pill--${v.status}`}>{v.status.replace('_', ' ')}</span></td>
                  <td>{v.region || '–'}</td>
                  <td>{canEdit && <button type="button" className="btn btn--secondary" onClick={() => openEdit(v)}>Edit</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {form && (
        <div className="modal-overlay" onClick={closeForm}>
          <div className="modal card" onClick={(e) => e.stopPropagation()}>
            <h2>{form.id ? 'Edit Vehicle' : 'Add Vehicle'}</h2>
            <div className="form-group">
              <label>Name / Model</label>
              <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>License Plate</label>
              <input value={form.licensePlate} onChange={(e) => setForm((f) => ({ ...f, licensePlate: e.target.value }))} disabled={!!form.id} />
            </div>
            <div className="form-group">
              <label>Type</label>
              <select value={form.vehicleType} onChange={(e) => setForm((f) => ({ ...f, vehicleType: e.target.value }))}>
                <option value="truck">Truck</option>
                <option value="van">Van</option>
                <option value="bike">Bike</option>
              </select>
            </div>
            <div className="form-group">
              <label>Max Load (kg)</label>
              <input type="number" value={form.maxLoadCapacity} onChange={(e) => setForm((f) => ({ ...f, maxLoadCapacity: +e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Odometer</label>
              <input type="number" value={form.odometer} onChange={(e) => setForm((f) => ({ ...f, odometer: +e.target.value }))} />
            </div>
            {form.id && (
              <div className="form-group">
                <label>Status</label>
                <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
                  <option value="available">Available</option>
                  <option value="on_trip">On Trip</option>
                  <option value="in_shop">In Shop</option>
                  <option value="out_of_service">Out of Service</option>
                </select>
              </div>
            )}
            <div className="form-group">
              <label>Region</label>
              <input value={form.region || ''} onChange={(e) => setForm((f) => ({ ...f, region: e.target.value }))} />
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
