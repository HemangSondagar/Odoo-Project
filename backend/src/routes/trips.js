import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const { state, vehicleId, driverId } = req.query;
    const where = {};
    if (state) where.state = state;
    if (vehicleId) where.vehicleId = vehicleId;
    if (driverId) where.driverId = driverId;
    const trips = await prisma.trip.findMany({
      where,
      include: { vehicle: true, driver: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(trips);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const trip = await prisma.trip.findUnique({
      where: { id: req.params.id },
      include: { vehicle: true, driver: true, expenses: true, fuelLogs: true },
    });
    if (!trip) return res.status(404).json({ error: 'Trip not found' });
    res.json(trip);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { vehicleId, driverId, cargoWeight, origin, destination } = req.body;
    if (!vehicleId || !driverId || cargoWeight === undefined || !origin || !destination) {
      return res.status(400).json({ error: 'Missing required fields: vehicleId, driverId, cargoWeight, origin, destination' });
    }
    const vehicle = await prisma.vehicle.findUnique({ where: { id: vehicleId } });
    const driver = await prisma.driver.findUnique({ where: { id: driverId } });
    if (!vehicle) return res.status(400).json({ error: 'Vehicle not found' });
    if (!driver) return res.status(400).json({ error: 'Driver not found' });
    if (vehicle.status !== 'available') return res.status(400).json({ error: 'Vehicle not available' });
    if (driver.status !== 'on_duty') return res.status(400).json({ error: 'Driver not on duty' });
    if (new Date(driver.licenseExpiryDate) <= new Date()) return res.status(400).json({ error: 'Driver license expired' });
    if (cargoWeight > vehicle.maxLoadCapacity) return res.status(400).json({ error: 'Cargo weight exceeds vehicle capacity' });
    const trip = await prisma.trip.create({
      data: { vehicleId, driverId, cargoWeight, origin, destination },
      include: { vehicle: true, driver: true },
    });
    res.status(201).json(trip);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const trip = await prisma.trip.findUnique({ where: { id: req.params.id }, include: { vehicle: true, driver: true } });
    if (!trip) return res.status(404).json({ error: 'Trip not found' });
    const { state, endOdometer } = req.body;
    const updates = { ...req.body };
    if (state === 'dispatched') {
      updates.dispatchDate = new Date();
      await prisma.vehicle.update({ where: { id: trip.vehicleId }, data: { status: 'on_trip', odometer: trip.startOdometer ?? trip.vehicle.odometer } });
      await prisma.driver.update({ where: { id: trip.driverId }, data: { status: 'on_trip' } });
      updates.startOdometer = trip.vehicle.odometer;
    } else if (state === 'completed') {
      updates.completionDate = new Date();
      if (endOdometer != null) await prisma.vehicle.update({ where: { id: trip.vehicleId }, data: { odometer: endOdometer, status: 'available' } });
      else await prisma.vehicle.update({ where: { id: trip.vehicleId }, data: { status: 'available' } });
      await prisma.driver.update({ where: { id: trip.driverId }, data: { status: 'on_duty' } });
    } else if (state === 'cancelled') {
      if (trip.state === 'dispatched') {
        await prisma.vehicle.update({ where: { id: trip.vehicleId }, data: { status: 'available' } });
        await prisma.driver.update({ where: { id: trip.driverId }, data: { status: 'on_duty' } });
      }
    }
    const updated = await prisma.trip.update({
      where: { id: req.params.id },
      data: updates,
      include: { vehicle: true, driver: true },
    });
    res.json(updated);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
