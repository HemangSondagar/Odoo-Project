import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './TablePages.css';

const EXPENSE_TYPES = ['maintenance', 'repair', 'parts', 'tires', 'other'];

export default function Expenses() {
  const { api } = useAuth();
  const [list, setList] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const [expensesRes, vehiclesRes] = await Promise.all([
        api('/expenses'),
        api('/vehicles'),
      ]);
      const expensesData = await expensesRes.json();
      const vehiclesData = await vehiclesRes.json();
      setList(expensesData);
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
    expenseType: 'maintenance',
    description: '',
    amount: 0,
    date: new Date().toISOString().slice(0, 10),
    vendor: '',
  });
  const closeForm = () => setForm(null);

  const save = async () => {
    if (!form) return;
    setSaving(true);
    try {
      await api('/expenses', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          date: new Date(form.date),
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
        <h1 className="page-title">Expenses & Fuel Logging</h1>
        <button type="button" className="btn btn--primary" onClick={openCreate}>Add Expense</button>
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
                <th>Amount</th>
                <th>Date</th>
                <th>Vendor</th>
              </tr>
            </thead>
            <tbody>
              {list.map((e) => (
                <tr key={e.id}>
                  <td>{e.vehicle?.name ?? e.vehicleId}</td>
                  <td>{e.expenseType}</td>
                  <td>{e.description || '–'}</td>
                  <td>{e.amount}</td>
                  <td>{e.date?.slice(0, 10)}</td>
                  <td>{e.vendor || '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {form && (
        <div className="modal-overlay" onClick={closeForm}>
          <div className="modal card" onClick={(e) => e.stopPropagation()}>
            <h2>Add Expense</h2>
            <div className="form-group">
              <label>Vehicle</label>
              <select value={form.vehicleId} onChange={(e) => setForm((f) => ({ ...f, vehicleId: e.target.value }))}>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>{v.name} ({v.licensePlate})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Type</label>
              <select value={form.expenseType} onChange={(e) => setForm((f) => ({ ...f, expenseType: e.target.value }))}>
                {EXPENSE_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea value={form.description || ''} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Amount</label>
              <input type="number" value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: +e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Date</label>
              <input type="date" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Vendor</label>
              <input value={form.vendor || ''} onChange={(e) => setForm((f) => ({ ...f, vendor: e.target.value }))} />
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
