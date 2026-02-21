import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './TablePages.css';

export default function Reports() {
  const { api } = useAuth();
  const [report, setReport] = useState('financial');
  const [dateFrom, setDateFrom] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10));
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().slice(0, 10));
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = () => {
    setLoading(true);
    if (report === 'financial') {
      api(`/reports/financial?dateFrom=${dateFrom}&dateTo=${dateTo}`)
        .then((r) => r.json())
        .then(setData)
        .finally(() => setLoading(false));
    } else {
      api(`/reports/trips?dateFrom=${dateFrom}&dateTo=${dateTo}`)
        .then((r) => r.json())
        .then(setData)
        .finally(() => setLoading(false));
    }
  };

  const exportCsv = () => {
    if (!data) return;
    let csv = '';
    if (report === 'financial' && data.summary) {
      csv = 'Vehicle,License Plate,Expenses,Fuel,Total Cost\n';
      data.summary.forEach((r) => {
        csv += `"${r.name}","${r.licensePlate}",${r.totalExpenses},${r.totalFuel},${r.totalCost}\n`;
      });
    } else if (report === 'trips' && data.trips) {
      csv = 'Vehicle,Driver,Origin,Destination,State,Completed\n';
      data.trips.forEach((t) => {
        csv += `"${t.vehicle?.name}","${t.driver?.name}","${t.origin}","${t.destination}",${t.state},${t.completionDate?.slice(0, 10) ?? ''}\n`;
      });
    }
    if (csv) {
      const blob = new Blob([csv], { type: 'text/csv' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `fleetflow-${report}-${dateFrom}-${dateTo}.csv`;
      a.click();
      URL.revokeObjectURL(a.href);
    }
  };

  return (
    <div className="table-page">
      <h1 className="page-title">Operational Analytics & Reports</h1>
      <p className="page-subtitle">Financial and trip reports; export to CSV.</p>
      <div className="filters">
        <select value={report} onChange={(e) => setReport(e.target.value)}>
          <option value="financial">Financial (by vehicle)</option>
          <option value="trips">Completed Trips</option>
        </select>
        <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
        <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
        <button type="button" className="btn btn--primary" onClick={load} disabled={loading}>
          {loading ? 'Loading…' : 'Generate'}
        </button>
        {data && (
          <button type="button" className="btn btn--secondary" onClick={exportCsv}>Export CSV</button>
        )}
      </div>
      {data && report === 'financial' && data.summary && (
        <div className="table-wrap card">
          <table>
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>License Plate</th>
                <th>Expenses</th>
                <th>Fuel</th>
                <th>Total Cost</th>
              </tr>
            </thead>
            <tbody>
              {data.summary.map((r) => (
                <tr key={r.id}>
                  <td>{r.name}</td>
                  <td>{r.licensePlate}</td>
                  <td>{r.totalExpenses}</td>
                  <td>{r.totalFuel}</td>
                  <td>{r.totalCost}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && report === 'trips' && data.trips && (
        <div className="table-wrap card">
          <table>
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Driver</th>
                <th>Origin</th>
                <th>Destination</th>
                <th>Completed</th>
              </tr>
            </thead>
            <tbody>
              {data.trips.map((t) => (
                <tr key={t.id}>
                  <td>{t.vehicle?.name}</td>
                  <td>{t.driver?.name}</td>
                  <td>{t.origin}</td>
                  <td>{t.destination}</td>
                  <td>{t.completionDate?.slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
