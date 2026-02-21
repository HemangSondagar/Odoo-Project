import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';
import './TablePages.css';

export default function DriverPerformance() {
  const { api } = useAuth();
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api('/driver-performance/leaderboard')
      .then(r => {
        if (!r.ok) throw new Error(`API error: ${r.status}`);
        return r.json();
      })
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setLeaderboard(data);
        } else {
          setError('No driver performance data available');
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('Performance load error:', err);
        setError('Failed to load driver performance: ' + err.message);
        setLoading(false);
      });
  }, [api]);

  const chartData = leaderboard.slice(0, 8);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05 } },
  };

  const rowVariants = {
    hidden: { opacity: 0, x: -20 },
    show: { opacity: 1, x: 0 },
  };

  if (loading) return (
    <div className="page-message" style={{ textAlign: 'center' }}>
      <div style={{ fontSize: '18px', marginBottom: '10px' }}>⏳ Loading performance data...</div>
      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Fetching driver rankings...</div>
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

  return (
    <motion.div initial="hidden" animate="show" variants={containerVariants}>
      <h1 className="page-title">🏆 Driver Performance Leaderboard</h1>
      <p className="page-subtitle">Safety & efficiency rankings</p>

      {/* Chart */}
      {chartData.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            backgroundColor: 'var(--surface)',
            padding: '20px',
            borderRadius: 'var(--radius)',
            marginBottom: '24px',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <h2 style={{ marginBottom: '16px', fontSize: '14px' }}>📊 Safety Score Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="safetyScore" fill="#10b981" name="Safety" />
              <Bar dataKey="efficiencyScore" fill="#3b82f6" name="Efficiency" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {/* Table */}
      <motion.div className="table-container" variants={containerVariants}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Driver</th>
              <th>Safety Score</th>
              <th>Efficiency</th>
              <th>Avg Score</th>
              <th>Trips</th>
              <th>Fuel Economy</th>
              <th>Incidents</th>
            </tr>
          </thead>
          <tbody>
            {leaderboard.length === 0 ? (
              <tr><td colSpan="8" style={{ textAlign: 'center', padding: '20px' }}>No performance data available</td></tr>
            ) : (
            leaderboard.map((driver, idx) => (
              <motion.tr key={driver.id} variants={rowVariants}>
                <td>
                  <motion.div
                    style={{
                      display: 'inline-block',
                      width: '32px',
                      height: '32px',
                      backgroundColor: idx === 0 ? '#fbbf24' : idx === 1 ? '#d1d5db' : '#f97316',
                      borderRadius: '50%',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontWeight: 'bold',
                      fontSize: '14px',
                    }}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: idx * 0.05 }}
                  >
                    {idx + 1}
                  </motion.div>
                </td>
                <td><strong>{driver.name}</strong></td>
                <td>
                  <motion.div
                    style={{
                      display: 'inline-block',
                      backgroundColor: driver.safetyScore >= 90 ? '#d1fae5' : '#fecaca',
                      color: driver.safetyScore >= 90 ? '#065f46' : '#7f1d1d',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontWeight: '600',
                    }}
                    whileHover={{ scale: 1.1 }}
                  >
                    {driver.safetyScore.toFixed(1)} 🎯
                  </motion.div>
                </td>
                <td>{driver.efficiencyScore.toFixed(1)} ⚡</td>
                <td><strong>{driver.avgScore} ⭐</strong></td>
                <td>{driver.totalTrips}</td>
                <td>{driver.avgFuelEconomy} km/L</td>
                <td>
                  <motion.span
                    style={{
                      display: 'inline-block',
                      backgroundColor: driver.accidentsCount > 0 ? '#fee2e2' : '#d1fae5',
                      color: driver.accidentsCount > 0 ? '#991b1b' : '#065f46',
                      padding: '2px 6px',
                      borderRadius: '3px',
                      fontSize: '12px',
                    }}
                    animate={{
                      opacity: driver.accidentsCount > 0 ? [1, 0.6, 1] : 1,
                    }}
                    transition={{
                      duration: 2,
                      repeat: driver.accidentsCount > 0 ? Infinity : 0,
                    }}
                  >
                    {driver.accidentsCount}
                  </motion.span>
                </td>
              </motion.tr>
            ))
            )}
          </tbody>
        </table>
      </motion.div>
    </motion.div>
  );
}
