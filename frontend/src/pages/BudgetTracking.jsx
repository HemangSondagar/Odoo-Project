import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';
import './TablePages.css';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
const STATUS_COLORS = {
  on_track: { bg: '#d1fae5', text: '#065f46', icon: '✅' },
  warning: { bg: '#fef3c7', text: '#92400e', icon: '⚠️' },
  over_budget: { bg: '#fee2e2', text: '#991b1b', icon: '❌' },
};

export default function BudgetTracking() {
  const { api } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [budgetAnalysis, setBudgetAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api('/vehicles')
      .then(r => {
        if (!r.ok) throw new Error(`API error: ${r.status}`);
        return r.json();
      })
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setVehicles(data);
          setSelectedVehicle(data[0].id);
        } else {
          setError('No vehicles available');
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('Budget load error:', err);
        setError('Failed to load vehicles: ' + err.message);
        setLoading(false);
      });
  }, [api]);

  useEffect(() => {
    if (selectedVehicle) {
      const currentMonth = new Date().toISOString().slice(0, 7);
      api(`/budget-tracking/analysis/${selectedVehicle}?month=${currentMonth}`)
        .then(r => r.json())
        .then(data => setBudgetAnalysis(data))
        .catch(() => toast.error('Failed to load budget analysis'));
    }
  }, [selectedVehicle, api]);

  if (loading) return (
    <div className="page-message" style={{ textAlign: 'center' }}>
      <div style={{ fontSize: '18px', marginBottom: '10px' }}>⏳ Loading budget data...</div>
      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Loading vehicle budget analysis...</div>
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

  if (vehicles.length === 0) return (
    <div className="page-message" style={{ textAlign: 'center' }}>
      <div style={{ fontSize: '18px', marginBottom: '10px' }}>📭 No vehicles found</div>
      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Add vehicles to track budgets</div>
    </div>
  );

  const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
  const itemVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

  const pieData = budgetAnalysis?.analysis?.map(item => ({
    name: item.category,
    value: parseFloat(item.spent),
  })) || [];

  return (
    <motion.div initial="hidden" animate="show" variants={containerVariants}>
      <h1 className="page-title">💳 Budget Tracking & Analysis</h1>
      <p className="page-subtitle">Vehicle expense budgets & spending forecasts</p>

      {/* Vehicle Selection */}
      {vehicles.length > 0 && (
        <motion.div variants={itemVariants} style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
            Select Vehicle
          </label>
          <select
            value={selectedVehicle}
            onChange={(e) => setSelectedVehicle(e.target.value)}
            style={{
              width: '100%',
              maxWidth: '300px',
              padding: '10px 12px',
              borderRadius: 'var(--radius)',
              border: '2px solid #e5e7eb',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer',
            }}
          >
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} - {v.licensePlate}
              </option>
            ))}
          </select>
        </motion.div>
      )}

      {/* Budget Summary */}
      {budgetAnalysis && (
        <>
          {/* Summary Cards */}
          <motion.div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '16px',
              marginBottom: '24px',
            }}
            variants={containerVariants}
          >
            {[
              { label: 'Total Budget', value: `$${budgetAnalysis.totalBudget.toFixed(2)}`, icon: '💰', color: '#3b82f6' },
              { label: 'Total Spent', value: `$${parseFloat(budgetAnalysis.totalSpent).toFixed(2)}`, icon: '📊', color: '#f59e0b' },
              { label: 'Remaining', value: `$${parseFloat(budgetAnalysis.remaining).toFixed(2)}`, icon: '💸', color: '#10b981' },
              { label: 'Usage', value: `${((parseFloat(budgetAnalysis.totalSpent) / budgetAnalysis.totalBudget) * 100).toFixed(1)}%`, icon: '📈', color: '#8b5cf6' },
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

          {/* Charts */}
          {pieData.length > 0 && (
            <motion.div
              variants={itemVariants}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '24px',
                marginBottom: '24px',
              }}
            >
              {/* Pie Chart */}
              <div style={{
                backgroundColor: 'var(--surface)',
                padding: '20px',
                borderRadius: 'var(--radius)',
                boxShadow: 'var(--shadow-sm)',
              }}>
                <h2 style={{ marginBottom: '16px', fontSize: '14px' }}>Spending by Category</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: $${value.toFixed(0)}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => `$${v.toFixed(2)}`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Budget vs Spent */}
              <div style={{
                backgroundColor: 'var(--surface)',
                padding: '20px',
                borderRadius: 'var(--radius)',
                boxShadow: 'var(--shadow-sm)',
              }}>
                <h2 style={{ marginBottom: '16px', fontSize: '14px' }}>Budget vs Actual Spending</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={budgetAnalysis.analysis}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="category" angle={-45} textAnchor="end" height={80} />
                    <YAxis />
                    <Tooltip formatter={(v) => `$${v.toFixed(2)}`} />
                    <Legend />
                    <Bar dataKey="budgetAmount" fill="#3b82f6" name="Budget" />
                    <Bar dataKey="spent" fill="#ef4444" name="Spent" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          )}

          {/* Category Details */}
          <motion.div
            variants={itemVariants}
            style={{
              backgroundColor: 'var(--surface)',
              padding: '20px',
              borderRadius: 'var(--radius)',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <h2 style={{ marginBottom: '16px', fontSize: '14px' }}>Category Breakdown</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {budgetAnalysis.analysis.map((item, idx) => {
                const statusStyle = STATUS_COLORS[item.status];
                const percentageUsed = parseFloat(item.percentageUsed);

                return (
                  <motion.div
                    key={item.category}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontWeight: '600', textTransform: 'capitalize' }}>{item.category}</span>
                      <span style={{
                        ...statusStyle,
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        fontWeight: '600',
                      }}>
                        {statusStyle.icon} {item.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div style={{
                      width: '100%',
                      height: '24px',
                      backgroundColor: '#f3f4f6',
                      borderRadius: '4px',
                      overflow: 'hidden',
                      marginBottom: '4px',
                    }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(percentageUsed, 100)}%` }}
                        transition={{ duration: 0.8 }}
                        style={{
                          height: '100%',
                          backgroundColor: percentageUsed > 100 ? '#ef4444' : percentageUsed > 80 ? '#f59e0b' : '#10b981',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '11px',
                          fontWeight: 'bold',
                          color: 'white',
                        }}
                      >
                        {percentageUsed.toFixed(0)}%
                      </motion.div>
                    </div>

                    {/* Details */}
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '12px',
                      color: 'var(--text-muted)',
                    }}>
                      <span>${parseFloat(item.spent).toFixed(2)} of ${item.budgetAmount.toFixed(2)}</span>
                      <span>Remaining: ${parseFloat(item.remaining).toFixed(2)}</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </>
      )}
    </motion.div>
  );
}
