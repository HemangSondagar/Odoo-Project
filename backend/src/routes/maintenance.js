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
    const list = await prisma.maintenance.findMany({
      where,
      include: { vehicle: true },
      orderBy: { serviceDate: 'desc' },
    });
    res.json(list);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const maintenance = await prisma.maintenance.create({ data: req.body });
    await prisma.vehicle.update({
      where: { id: maintenance.vehicleId },
      data: { status: 'in_shop' },
    });
    res.status(201).json(maintenance);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const maintenance = await prisma.maintenance.update({
      where: { id: req.params.id },
      data: req.body,
    });
    res.json(maintenance);
  } catch (e) {
    if (e.code === 'P2025') return res.status(404).json({ error: 'Maintenance not found' });
    res.status(500).json({ error: e.message });
  }
});

export default router;
