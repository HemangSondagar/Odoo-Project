import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// Get fuel analytics for a vehicle
router.get('/analytics/:vehicleId', authenticate, async (req, res) => {
  try {
    const { vehicleId } = req.params;
    const days = parseInt(req.query.days) || 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const fuelLogs = await prisma.fuelLog.findMany({
      where: {
        vehicleId,
        date: { gte: startDate },
      },
      orderBy: { date: 'asc' },
    });

    const trips = await prisma.trip.findMany({
      where: {
        vehicleId,
        completionDate: { gte: startDate },
        state: 'completed',
      },
    });

    // Calculate metrics
    const totalFuel = fuelLogs.reduce((sum, log) => sum + log.liters, 0);
    const totalCost = fuelLogs.reduce((sum, log) => sum + log.cost, 0);
    const totalDistance = trips.reduce((sum, trip) => sum + ((trip.endOdometer || 0) - (trip.startOdometer || 0)), 0);
    const avgFuelEconomy = totalDistance > 0 ? (totalDistance / totalFuel).toFixed(2) : 0;

    // Predict next fuel cost
    const predictedMonthlyFuel = (totalFuel / days) * 30;
    const avgFuelPrice = totalFuel > 0 ? totalCost / totalFuel : 0;
    const predictedMonthlyCost = (predictedMonthlyFuel * avgFuelPrice).toFixed(2);

    res.json({
      period: { days, startDate },
      totalFuel: totalFuel.toFixed(2),
      totalCost: totalCost.toFixed(2),
      totalDistance: totalDistance.toFixed(2),
      avgFuelEconomy,
      predictions: {
        predictedMonthlyFuel: predictedMonthlyFuel.toFixed(2),
        predictedMonthlyCost,
      },
      fuelLogs,
      efficiency: avgFuelEconomy > 5 ? 'Good' : avgFuelEconomy > 3 ? 'Average' : 'Poor',
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get fleet fuel analytics summary
router.get('/summary/fleet', authenticate, async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const fuelLogs = await prisma.fuelLog.findMany({
      where: { date: { gte: startDate } },
    });

    const totalCost = fuelLogs.reduce((sum, log) => sum + log.cost, 0);
    const totalLiters = fuelLogs.reduce((sum, log) => sum + log.liters, 0);
    const avgPrice = totalLiters > 0 ? (totalCost / totalLiters).toFixed(2) : 0;

    // Group by vehicle for comparison
    const vehicles = await prisma.vehicle.findMany();
    const vehicleStats = await Promise.all(
      vehicles.map(async (v) => {
        const logs = fuelLogs.filter((f) => f.vehicleId === v.id);
        const cost = logs.reduce((sum, log) => sum + log.cost, 0);
        return { vehicleId: v.id, name: v.name, cost, liters: logs.length };
      })
    );

    res.json({
      totalCost: totalCost.toFixed(2),
      totalLiters: totalLiters.toFixed(2),
      avgPricePerLiter: avgPrice,
      vehicleStats: vehicleStats.sort((a, b) => b.cost - a.cost),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
