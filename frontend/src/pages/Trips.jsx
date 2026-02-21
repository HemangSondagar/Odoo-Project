import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './TablePages.css';

export default function Trips() {
  const { api, user } = useAuth();
  const canCreate = ['fleet_manager', 'dispatcher'].includes(user?.role);
  const [list, setList] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stateFilter, setStateFilter] = useState('');
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadTrips = () => {
    const q = stateFilter ? `?state=${stateFilter}` : '';
    return api('/trips' + q).then((r) => r.json()).then(setList);
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([
      loadTrips(),
      api('/vehicles').then((r) => r.json()).then(setVehicles),
      api('/drivers').then((r) => r.json()).then(setDrivers),
    ]).finally(() => setLoading(false));
  }, [stateFilter]);

  const availableVehicles = vehicles.filter((v) => v.status === 'available');
  const availableDrivers = drivers.filter((d) => d.status === 'on_duty' && new Date(d.licenseExpiryDate) > new Date());

  const openCreate = () => setForm({
    vehicleId: availableVehicles[0]?.id || '', driverId: availableDrivers[0]?.id || '',
    cargoWeight: 0, origin: '', destination: '',
  });
  const openEdit = (t) => setForm({
    ...t,
    vehicleId: t.vehicleId || t.vehicle?.id,
    driverId: t.driverId || t.driver?.id,
    endOdometer: t.endOdometer ?? t.vehicle?.odometer,
  });
  const closeForm = () => setForm(null);

  const save = async () => {
    if (!form) return;
    setSaving(true);
    try {
      if (form.id) {
        await api(`/trips/${form.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ state: form.state, endOdometer: form.endOdometer }),
        });
      } else {
        await api('/trips', {
          method: 'POST',
          body: JSON.stringify({
            vehicleId: form.vehicleId,
            driverId: form.driverId,
            cargoWeight: +form.cargoWeight,
            origin: form.origin,
            destination: form.destination,
          }),
        });
      }
      closeForm();
      loadTrips();
    } catch (err) {
      alert(err.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const dispatch = async (t) => {
    try {
      await api(`/trips/${t.id}`, { method: 'PATCH', body: JSON.stringify({ state: 'dispatched' }) });
      loadTrips();
    } catch (err) {
      alert(err.message || 'Failed');
    }
  };

  const complete = async (t) => {
    const endOdometer = prompt('End odometer reading:', t.vehicle?.odometer);
    if (endOdometer == null) return;
    try {
      await api(`/trips/${t.id}`, { method: 'PATCH', body: JSON.stringify({ state: 'completed', endOdometer: +endOdometer }) });
      loadTrips();
    } catch (err) {
      alert(err.message || 'Failed');
    }
  };

  const cancel = async (t) => {
    if (!confirm('Cancel this trip?')) return;
    try {
      await api(`/trips/${t.id}`, { method: 'PATCH', body: JSON.stringify({ state: 'cancelled' }) });
      loadTrips();
    } catch (err) {
      alert(err.message || 'Failed');
    }
  };

  return (
    <div className="table-page">
      <div className="page-header">
        <h1 className="page-title">Trips</h1>
        {canCreate && (
          <button type="button" className="btn btn--primary" onClick={openCreate} disabled={availableVehicles.length === 0 || availableDrivers.length === 0}>
            Create Trip
          </button>
        )}
      </div>
      <div className="filters">
        <select value={stateFilter} onChange={(e) => setStateFilter(e.target.value)}>
          <option value="">All states</option>
          <option value="draft">Draft</option>
          <option value="dispatched">Dispatched</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>
      {loading ? (
        <p className="page-message">Loading…</p>
      ) : (
        <div className="table-wrap card">
          <table>
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Driver</th>
                <th>Cargo (kg)</th>
                <th>Origin → Destination</th>
                <th>State</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((t) => (
                <tr key={t.id}>
                  <td>{t.vehicle?.name ?? t.vehicleId}</td>
                  <td>{t.driver?.name ?? t.driverId}</td>
                  <td>{t.cargoWeight}</td>
                  <td>{t.origin} → {t.destination}</td>
                  <td><span className={`pill pill--${t.state}`}>{t.state}</span></td>
                  <td>
                    {t.state === 'draft' && <button type="button" className="btn btn--primary" onClick={() => dispatch(t)}>Dispatch</button>}
                    {t.state === 'dispatched' && <button type="button" className="btn btn--primary" onClick={() => complete(t)}>Complete</button>}
                    {['draft', 'dispatched'].includes(t.state) && <button type="button" className="btn btn--danger" onClick={() => cancel(t)}>Cancel</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {form && !form.id && (
        <div className="modal-overlay" onClick={closeForm}>
          <div className="modal card" onClick={(e) => e.stopPropagation()}>
            <h2>Create Trip</h2>
            <div className="form-group">
              <label>Vehicle</label>
              <select value={form.vehicleId} onChange={(e) => setForm((f) => ({ ...f, vehicleId: e.target.value }))}>
                {availableVehicles.map((v) => (
                  <option key={v.id} value={v.id}>{v.name} ({v.licensePlate}) – max {v.maxLoadCapacity} kg</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Driver</label>
              <select value={form.driverId} onChange={(e) => setForm((f) => ({ ...f, driverId: e.target.value }))}>
                {availableDrivers.map((d) => (
                  <option key={d.id} value={d.id}>{d.name} ({d.employeeId})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Cargo Weight (kg)</label>
              <input type="number" value={form.cargoWeight} onChange={(e) => setForm((f) => ({ ...f, cargoWeight: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Origin</label>
              <input value={form.origin} onChange={(e) => setForm((f) => ({ ...f, origin: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Destination</label>
              <input value={form.destination} onChange={(e) => setForm((f) => ({ ...f, destination: e.target.value }))} />
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn--primary" onClick={save} disabled={saving}>{saving ? 'Creating…' : 'Create'}</button>
              <button type="button" className="btn btn--secondary" onClick={closeForm}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
