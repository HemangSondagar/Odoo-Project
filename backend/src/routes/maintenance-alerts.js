import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// Get maintenance alerts
router.get('/', authenticate, async (req, res) => {
  try {
    const alerts = await prisma.maintenanceAlert.findMany({
      where: { resolved: false },
      orderBy: { createdAt: 'desc' },
      include: {
        vehicle: { select: { id: true, name: true, licensePlate: true } },
      },
    });

    res.json(alerts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create maintenance alert
router.post('/', authenticate, async (req, res) => {
  try {
    const { vehicleId, alertType, severity, description } = req.body;

    const alert = await prisma.maintenanceAlert.create({
      data: {
        vehicleId,
        alertType,
        severity,
        description,
      },
    });

    res.json(alert);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Predict maintenance needs based on odometer
router.post('/predict/:vehicleId', authenticate, async (req, res) => {
  try {
    const { vehicleId } = req.params;
    const vehicle = await prisma.vehicle.findUnique({ where: { id: vehicleId } });

    if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });

    const predictions = [];
    const odometer = vehicle.odometer;

    // Common maintenance intervals
    if (odometer % 10000 < 1000) predictions.push({ type: 'oil_change', urgency: 'high' });
    if (odometer % 40000 < 1000) predictions.push({ type: 'tire_rotation', urgency: 'medium' });
    if (odometer % 80000 < 1000) predictions.push({ type: 'brake_inspection', urgency: 'high' });
    if (odometer % 100000 < 1000) predictions.push({ type: 'transmission_fluid', urgency: 'medium' });

    res.json({
      vehicleId,
      currentOdometer: odometer,
      predictions,
      nextMaintenanceKm: 10000 - (odometer % 10000),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Resolve alert
router.patch('/:alertId/resolve', authenticate, async (req, res) => {
  try {
    const alert = await prisma.maintenanceAlert.update({
      where: { id: req.params.alertId },
      data: { resolved: true },
    });

    res.json(alert);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
