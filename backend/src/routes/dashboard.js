import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

router.use(authMiddleware);

router.get('/kpis', async (req, res) => {
  try {
    const [activeFleet, maintenanceAlerts, totalVehicles, assignedVehicles, pendingCargo] = await Promise.all([
      prisma.vehicle.count({ where: { status: 'on_trip' } }),
      prisma.vehicle.count({ where: { status: 'in_shop' } }),
      prisma.vehicle.count({ where: { status: { not: 'out_of_service' } } }),
      prisma.vehicle.count({ where: { status: { in: ['on_trip', 'in_shop'] } } }),
      prisma.trip.count({ where: { state: 'draft' } }),
    ]);
    const utilizationRate = totalVehicles > 0 ? (assignedVehicles / totalVehicles) * 100 : 0;
    res.json({
      activeFleet,
      maintenanceAlerts,
      utilizationRate: Math.round(utilizationRate * 100) / 100,
      pendingCargo,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
