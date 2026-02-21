import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const { vehicleId } = req.query;
    const where = vehicleId ? { vehicleId } : {};
    const list = await prisma.fuelLog.findMany({
      where,
      include: { vehicle: true },
      orderBy: { date: 'desc' },
    });
    res.json(list);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const fuelLog = await prisma.fuelLog.create({ data: req.body });
    res.status(201).json(fuelLog);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
