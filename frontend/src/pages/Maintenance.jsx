import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './TablePages.css';

export default function Maintenance() {
  const { api } = useAuth();
  const [list, setList] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const [maintenanceRes, vehiclesRes] = await Promise.all([
        api('/maintenance'),
        api('/vehicles'),
      ]);
      const maintenanceData = await maintenanceRes.json();
      const vehiclesData = await vehiclesRes.json();
      setList(maintenanceData);
      setVehicles(vehiclesData);
    } catch (error) {
      console.error('Failed to load:', error);
      alert('Failed to load data. Check if backend is running and database is set up.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => setForm({
    vehicleId: vehicles[0]?.id || '',
    serviceType: 'preventive',
    description: '',
    serviceDate: new Date().toISOString().slice(0, 10),
    cost: 0,
    serviceProvider: '',
  });
  const closeForm = () => setForm(null);

  const save = async () => {
    if (!form) return;
    setSaving(true);
    try {
      await api('/maintenance', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          serviceDate: new Date(form.serviceDate),
        }),
      });
      closeForm();
      load();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="table-page">
      <div className="page-header">
        <h1 className="page-title">Maintenance & Service Logs</h1>
        <button type="button" className="btn btn--primary" onClick={openCreate}>Add Service</button>
      </div>
      {loading ? (
        <p className="page-message">Loading…</p>
      ) : (
        <div className="table-wrap card">
          <table>
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Type</th>
                <th>Description</th>
                <th>Date</th>
                <th>Cost</th>
                <th>Provider</th>
              </tr>
            </thead>
            <tbody>
              {list.map((m) => (
                <tr key={m.id}>
                  <td>{m.vehicle?.name ?? m.vehicleId}</td>
                  <td>{m.serviceType}</td>
                  <td>{m.description}</td>
                  <td>{m.serviceDate?.slice(0, 10)}</td>
                  <td>{m.cost}</td>
                  <td>{m.serviceProvider || '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {form && (
        <div className="modal-overlay" onClick={closeForm}>
          <div className="modal card" onClick={(e) => e.stopPropagation()}>
            <h2>Add Service Log</h2>
            <div className="form-group">
              <label>Vehicle</label>
              <select value={form.vehicleId} onChange={(e) => setForm((f) => ({ ...f, vehicleId: e.target.value }))}>
                {vehicles.filter((v) => v.status !== 'out_of_service').map((v) => (
                  <option key={v.id} value={v.id}>{v.name} ({v.licensePlate})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Service Type</label>
              <select value={form.serviceType} onChange={(e) => setForm((f) => ({ ...f, serviceType: e.target.value }))}>
                <option value="preventive">Preventive</option>
                <option value="reactive">Reactive</option>
                <option value="inspection">Inspection</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Date</label>
              <input type="date" value={form.serviceDate} onChange={(e) => setForm((f) => ({ ...f, serviceDate: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Cost</label>
              <input type="number" value={form.cost} onChange={(e) => setForm((f) => ({ ...f, cost: +e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Service Provider</label>
              <input value={form.serviceProvider || ''} onChange={(e) => setForm((f) => ({ ...f, serviceProvider: e.target.value }))} />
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
