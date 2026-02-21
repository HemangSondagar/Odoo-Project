import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import dashboardRoutes from './routes/dashboard.js';
import vehicleRoutes from './routes/vehicles.js';
import driverRoutes from './routes/drivers.js';
import tripRoutes from './routes/trips.js';
import maintenanceRoutes from './routes/maintenance.js';
import expenseRoutes from './routes/expenses.js';
import fuelLogRoutes from './routes/fuelLogs.js';
import reportRoutes from './routes/reports.js';
import driverPerformanceRoutes from './routes/driver-performance.js';
import fuelAnalyticsRoutes from './routes/fuel-analytics.js';
import maintenanceAlertsRoutes from './routes/maintenance-alerts.js';
import gpsTrackingRoutes from './routes/gps-tracking.js';
import notificationsRoutes from './routes/notifications.js';
import budgetTrackingRoutes from './routes/budget-tracking.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Check environment variables
if (!process.env.DATABASE_URL) {
  console.error('❌ ERROR: DATABASE_URL not found in .env file!');
  console.error('   Make sure .env file exists in backend folder');
  process.exit(1);
}

// Ensure the logs directory exists
if (!fs.existsSync(path.join(__dirname, '../logs'))) {
  fs.mkdirSync(path.join(__dirname, '../logs'));
}

const app = express();
const PORT = process.env.PORT || 3004;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

// Create a write stream for logging
const logFile = path.join(__dirname, '../logs/server.log');
const logStream = fs.createWriteStream(logFile, { flags: 'a' });

app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
app.use(express.json());

// Middleware to log requests
app.use((req, res, next) => {
  const logEntry = `${new Date().toISOString()} - ${req.method} ${req.url}\n`;
  logStream.write(logEntry);
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/drivers', driverRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/fuel-logs', fuelLogRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/driver-performance', driverPerformanceRoutes);
app.use('/api/fuel-analytics', fuelAnalyticsRoutes);
app.use('/api/maintenance-alerts', maintenanceAlertsRoutes);
app.use('/api/gps-tracking', gpsTrackingRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/budget-tracking', budgetTrackingRoutes);

app.get('/api/health', (_, res) => res.json({ ok: true }));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`✅ FleetFlow API running at http://localhost:${PORT}`);
  const dbInfo = process.env.DATABASE_URL?.split('@')[1] || 'configured';
  console.log(`   Database: ${dbInfo}`);
});
