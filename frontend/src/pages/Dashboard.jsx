import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import './Dashboard.css';

const AnimatedCounter = ({ value }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let timer;
    if (displayValue < value) {
      timer = setTimeout(() => {
        setDisplayValue(Math.min(displayValue + Math.ceil((value - displayValue) / 10), value));
      }, 30);
    }
    return () => clearTimeout(timer);
  }, [displayValue, value]);

  return <span>{displayValue}</span>;
};

export default function Dashboard() {
  const { api } = useAuth();
  const [kpis, setKpis] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api('/dashboard/kpis').then(r => r.ok ? r.json() : null),
      api('/fuel-analytics/summary/fleet?days=30').then(r => r.ok ? r.json() : null),
      api('/driver-performance/leaderboard').then(r => r.ok ? r.json() : null),
    ])
      .then(([kpiData, fuelData, perfData]) => {
        setKpis(kpiData);
        if (fuelData?.vehicleStats) {
          setChartData(fuelData.vehicleStats.slice(0, 5).map((v, i) => ({
            name: v.name,
            cost: parseFloat(v.cost),
          })));
        }
        setError('');
      })
      .catch((e) => setError(e?.message || 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, [api]);

  if (loading) return <p className="page-message">Loading KPIs…</p>;
  if (error) return <p className="page-message error">Error: {error}</p>;
  if (!kpis) return null;

  const cards = [
    { label: 'Active Fleet', value: kpis.activeFleet, to: '/trips?state=dispatched', color: '#3b82f6', icon: '🚚' },
    { label: 'Maintenance', value: kpis.maintenanceAlerts, to: '/vehicles?status=in_shop', color: '#f59e0b', icon: '⚙️' },
    { label: 'Utilization', value: `${kpis.utilizationRate}%`, to: '/vehicles', color: '#10b981', icon: '📊' },
    { label: 'Pending Cargo', value: kpis.pendingCargo, to: '/trips?state=draft', color: '#8b5cf6', icon: '📦' },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
    hover: { y: -8, boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' },
  };

  return (
    <motion.div className="dashboard" initial="hidden" animate="show" variants={containerVariants}>
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <h1 className="page-title">📡 Command Center</h1>
        <p className="page-subtitle">Real-time fleet overview & live KPIs</p>
      </motion.div>

      {/* KPI Cards */}
      <motion.div className="kpi-grid" variants={containerVariants}>
        {cards.map((c, idx) => (
          <motion.div key={c.label} variants={cardVariants} whileHover="hover" custom={idx}>
            <Link to={c.to} className="kpi-card card" style={{ '--accent-color': c.color }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>{c.icon}</div>
              <span className="kpi-label">{c.label}</span>
              <motion.span
                className="kpi-value"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', delay: 0.2 }}
              >
                {typeof c.value === 'number' ? <AnimatedCounter value={c.value} /> : c.value}
              </motion.span>
              <motion.div
                style={{
                  width: '4px',
                  height: '4px',
                  backgroundColor: c.color,
                  borderRadius: '50%',
                  marginTop: '8px',
                }}
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </Link>
          </motion.div>
        ))}
      </motion.div>

      {/* Charts Section */}
      {chartData.length > 0 && (
        <motion.div
          className="charts-section"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          style={{
            marginTop: '32px',
            padding: '20px',
            backgroundColor: 'var(--surface)',
            borderRadius: 'var(--radius)',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <h2 style={{ marginBottom: '20px', fontSize: '16px', fontWeight: '600' }}>💰 Top Fuel Expenses</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="cost" fill="#3b82f6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {/* Status Indicators */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        style={{
          marginTop: '24px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '12px',
        }}
      >
        {[
          { label: 'Active Trips', count: kpis.activeFleet, color: '#3b82f6' },
          { label: 'Available', count: kpis.utilizationRate, color: '#10b981' },
          { label: 'In Maintenance', count: kpis.maintenanceAlerts, color: '#f59e0b' },
        ].map((stat) => (
          <motion.div
            key={stat.label}
            style={{
              padding: '12px',
              backgroundColor: `${stat.color}15`,
              borderLeft: `4px solid ${stat.color}`,
              borderRadius: '4px',
              textAlign: 'center',
            }}
            whileHover={{ scale: 1.05 }}
          >
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>{stat.label}</div>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: stat.color }}>
              <AnimatedCounter value={stat.count} />
            </div>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
}

