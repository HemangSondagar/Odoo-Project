import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import toast from 'react-hot-toast';
import './TablePages.css';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function FuelAnalytics() {
  const { api } = useAuth();
  const [fleetData, setFleetData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [vehicleAnalytics, setVehicleAnalytics] = useState(null);

  useEffect(() => {
    Promise.all([
      api('/fuel-analytics/summary/fleet?days=30')
        .then(r => {
          if (!r.ok) throw new Error(`API error: ${r.status}`);
          return r.json();
        }),
    ])
      .then(([fleet]) => {
        if (fleet) {
          setFleetData(fleet);
        } else {
          setError('No fuel data available');
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('Fuel analytics load error:', err);
        setError('Failed to load fuel analytics: ' + err.message);
        setLoading(false);
      });
  }, [api]);

  useEffect(() => {
    if (selectedVehicle) {
      api(`/fuel-analytics/analytics/${selectedVehicle}?days=30`)
        .then(r => r.json())
        .then(data => setVehicleAnalytics(data))
        .catch(() => toast.error('Failed to load vehicle analytics'));
    }
  }, [selectedVehicle, api]);

  if (loading) return (
    <div className="page-message" style={{ textAlign: 'center' }}>
      <div style={{ fontSize: '18px', marginBottom: '10px' }}>⏳ Loading fuel analytics...</div>
      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Analyzing fuel consumption data...</div>
    </div>
  );

  if (error) return (
    <div className="page-message error" style={{ textAlign: 'center', padding: '40px 20px' }}>
      <div style={{ fontSize: '18px', marginBottom: '10px' }}>❌ {error}</div>
      <button onClick={() => window.location.reload()} style={{
        marginTop: '10px',
        padding: '8px 16px',
        backgroundColor: '#3b82f6',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer'
      }}>Retry</button>
    </div>
  );

  if (!fleetData) return (
    <div className="page-message" style={{ textAlign: 'center' }}>
      <div style={{ fontSize: '18px', marginBottom: '10px' }}>📭 No data available</div>
      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>No fuel consumption data to display</div>
    </div>
  );

  const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
  const itemVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

  return (
    <motion.div initial="hidden" animate="show" variants={containerVariants}>
      <h1 className="page-title">⛽ Fuel Analytics & Predictions</h1>
      <p className="page-subtitle">Real-time fuel consumption & cost forecasting</p>

      {/* Summary Cards */}
      <motion.div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '24px' }} variants={containerVariants}>
        {[
          { label: 'Total Cost (30d)', value: `$${parseFloat(fleetData.totalCost).toFixed(2)}`, icon: '💰', color: '#ef4444' },
          { label: 'Total Consumed', value: `${parseFloat(fleetData.totalLiters).toFixed(2)}L`, icon: '⛽', color: '#3b82f6' },
          { label: 'Avg Price/Liter', value: `$${parseFloat(fleetData.avgPricePerLiter).toFixed(2)}`, icon: '📊', color: '#f59e0b' },
          { label: 'Top Consumer', value: fleetData.vehicleStats?.[0]?.name || 'N/A', icon: '🚚', color: '#8b5cf6' },
        ].map((card, i) => (
          <motion.div key={i} variants={itemVariants} whileHover={{ scale: 1.05 }} style={{
            padding: '16px',
            backgroundColor: `${card.color}15`,
            border: `2px solid ${card.color}`,
            borderRadius: 'var(--radius)',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '24px', marginBottom: '8px' }}>{card.icon}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>{card.label}</div>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: card.color }}>{card.value}</div>
          </motion.div>
        ))}
      </motion.div>

      {/* Fleet Chart */}
      {fleetData.vehicleStats?.length > 0 && (
        <motion.div variants={itemVariants} style={{
          backgroundColor: 'var(--surface)',
          padding: '20px',
          borderRadius: 'var(--radius)',
          boxShadow: 'var(--shadow-sm)',
          marginBottom: '24px',
        }}>
          <h2 style={{ marginBottom: '16px', fontSize: '14px' }}>🚗 Fuel Cost by Vehicle (Top 5)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={fleetData.vehicleStats.slice(0, 5)}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
              <YAxis />
              <Tooltip formatter={(v) => `$${v.toFixed(2)}`} />
              <Bar dataKey="cost" fill="#ef4444" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {/* Vehicle Selection */}
      {fleetData.vehicleStats?.length > 0 && (
        <motion.div variants={itemVariants}>
          <h2 style={{ marginBottom: '12px', fontSize: '14px', fontWeight: '600' }}>📋 Select Vehicle for Details</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '8px', marginBottom: '24px' }}>
            {fleetData.vehicleStats.slice(0, 8).map((v) => (
              <motion.button
                key={v.vehicleId}
                onClick={() => setSelectedVehicle(v.vehicleId)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                style={{
                  padding: '10px 12px',
                  backgroundColor: selectedVehicle === v.vehicleId ? '#3b82f6' : 'var(--surface)',
                  color: selectedVehicle === v.vehicleId ? 'white' : 'inherit',
                  border: `2px solid ${selectedVehicle === v.vehicleId ? '#3b82f6' : '#e5e7eb'}`,
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: '600',
                  transition: 'all 0.2s',
                }}
              >
                {v.name}
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Vehicle Details */}
      {vehicleAnalytics && (
        <motion.div variants={itemVariants} style={{
          backgroundColor: 'var(--surface)',
          padding: '20px',
          borderRadius: 'var(--radius)',
          boxShadow: 'var(--shadow-sm)',
        }}>
          <h2 style={{ marginBottom: '16px', fontSize: '14px' }}>📈 {vehicleAnalytics.predictions ? 'Predictions & Analytics' : 'Analytics'}</h2>
          <motion.div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px', marginBottom: '20px' }} variants={containerVariants}>
            {[
              { label: 'Total Consumed', value: `${parseFloat(vehicleAnalytics.totalFuel).toFixed(2)}L` },
              { label: 'Efficiency', value: vehicleAnalytics.efficiency },
              { label: 'Avg Fuel Economy', value: `${vehicleAnalytics.avgFuelEconomy} km/L` },
              { label: 'Predicted Monthly', value: `$${parseFloat(vehicleAnalytics.predictions?.predictedMonthlyCost).toFixed(2)}` },
            ].map((stat, i) => (
              <motion.div key={i} variants={itemVariants} style={{
                padding: '12px',
                backgroundColor: '#f3f4f6',
                borderRadius: '6px',
                textAlign: 'center',
              }}>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{stat.label}</div>
                <div style={{ fontSize: '16px', fontWeight: 'bold', marginTop: '4px' }}>{stat.value}</div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
}
