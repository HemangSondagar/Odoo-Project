import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

router.use(authMiddleware);

router.get('/financial', async (req, res) => {
  try {
    const { dateFrom, dateTo } = req.query;
    const from = dateFrom ? new Date(dateFrom) : new Date(0);
    const to = dateTo ? new Date(dateTo) : new Date();
    const vehicles = await prisma.vehicle.findMany({
      where: { status: { not: 'out_of_service' } },
      include: {
        expenses: { where: { date: { gte: from, lte: to } } },
        fuelLogs: { where: { date: { gte: from, lte: to } } },
      },
    });
    const summary = vehicles.map((v) => ({
      id: v.id,
      name: v.name,
      licensePlate: v.licensePlate,
      totalExpenses: v.expenses.reduce((s, e) => s + e.amount, 0),
      totalFuel: v.fuelLogs.reduce((s, f) => s + f.cost, 0),
      totalCost: v.expenses.reduce((s, e) => s + e.amount, 0) + v.fuelLogs.reduce((s, f) => s + f.cost, 0),
    }));
    res.json({ dateFrom: from, dateTo: to, summary });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/trips', async (req, res) => {
  try {
    const { dateFrom, dateTo } = req.query;
    const from = dateFrom ? new Date(dateFrom) : new Date(0);
    const to = dateTo ? new Date(dateTo) : new Date();
    const trips = await prisma.trip.findMany({
      where: {
        state: 'completed',
        completionDate: { gte: from, lte: to },
      },
      include: { vehicle: true, driver: true },
    });
    res.json({ dateFrom: from, dateTo: to, trips });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
