import express from 'express';
import { PrismaClient } from '@prisma/client';
// import { authenticate } from '../middleware/auth.js'; // keep disabled for now

const router = express.Router();
const prisma = new PrismaClient();

/* ⭐ Get GPS locations for a vehicle */
router.get('/vehicle/:vehicleId', async (req, res) => {
  try {
    const { vehicleId } = req.params;
    const limit = parseInt(req.query.limit) || 100;

    const locations = await prisma.GPSLocation.findMany({
      where: { vehicleId },
      orderBy: { timestamp: 'desc' },
      take: limit,
    });

    res.json(locations.reverse());
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

/* ⭐ Get live locations for all vehicles on trip */
router.get('/live/all', async (req, res) => {
  try {
    const onTripVehicles = await prisma.vehicle.findMany({
      where: { status: 'on_trip' },
    });

    const liveLocations = await Promise.all(
      onTripVehicles.map(async (v) => {
        const latest = await prisma.GPSLocation.findFirst({
          where: { vehicleId: v.id },
          orderBy: { timestamp: 'desc' },
        });

        return latest
          ? {
              vehicleId: v.id,
              name: v.name,
              licensePlate: v.licensePlate,
              ...latest,
            }
          : null;
      })
    );

    res.json(liveLocations.filter(Boolean));
  } catch (error) {
    console.error("LIVE LOCATION ERROR:", error);
    res.status(500).json({ error: error.message });
  }
});

/* ⭐ Log GPS location (from IoT device) */
router.post('/track', async (req, res) => {
  try {
    const { vehicleId, tripId, latitude, longitude, speed, heading } = req.body;

    const location = await prisma.GPSLocation.create({
      data: { vehicleId, tripId, latitude, longitude, speed, heading },
    });

    res.json(location);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

/* ⭐ Get trip route */
router.get('/trip/:tripId', async (req, res) => {
  try {
    const locations = await prisma.GPSLocation.findMany({
      where: { tripId: req.params.tripId },
      orderBy: { timestamp: 'asc' },
    });

    res.json(locations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

export default router;