import express from "express";
import { PrismaClient } from "@prisma/client";
// import { authenticate } from "../middleware/auth.js";  // disabled for now

const router = express.Router();
const prisma = new PrismaClient();

/* =====================================================
   ⭐ Get driver performance leaderboard
===================================================== */
router.get("/leaderboard", async (req, res) => {
  try {
    const performances = await prisma.driverPerformance.findMany({
      orderBy: { safetyScore: "desc" },
      take: 50,
      include: {
        driver: {
          select: { id: true, name: true, employeeId: true },
        },
      },
    });

    const formatted = performances.map((p) => ({
      id: p.id,
      driverId: p.driverId,
      name: p.driver?.name || "Unknown",
      employeeId: p.driver?.employeeId || null,
      safetyScore: p.safetyScore,
      efficiencyScore: p.efficiencyScore,
      avgScore: ((p.safetyScore + p.efficiencyScore) / 2).toFixed(2),
      totalTrips: p.totalTrips,
      tripsCompleted: p.tripsCompleted,
      accidentsCount: p.accidentsCount,
      avgFuelEconomy: p.avgFuelEconomy ? p.avgFuelEconomy.toFixed(2) : "N/A",
    }));

    res.json(formatted);
  } catch (error) {
    console.error("Leaderboard error:", error);
    res.status(500).json({ error: error.message });
  }
});

/* =====================================================
   ⭐ Get single driver performance
===================================================== */
router.get("/:driverId", async (req, res) => {
  try {
    const performance = await prisma.driverPerformance.findUnique({
      where: { driverId: req.params.driverId },
    });

    if (!performance) {
      return res.status(404).json({ error: "Driver performance not found" });
    }

    res.json(performance);
  } catch (error) {
    console.error("Single driver error:", error);
    res.status(500).json({ error: error.message });
  }
});

/* =====================================================
   ⭐ Update driver performance after trip
===================================================== */
router.post("/:driverId/update", async (req, res) => {
  try {
    const { safetyIncident, tripDistance, fuelUsed } = req.body;

    const existing = await prisma.driverPerformance.findUnique({
      where: { driverId: req.params.driverId },
    });

    if (!existing) {
      return res.status(404).json({
        error: "Driver performance record not found",
      });
    }

    const safetyAdjustment = safetyIncident ? -5 : 0;

    const newSafetyScore = Math.max(
      0,
      Math.min(100, existing.safetyScore + safetyAdjustment + 0.5)
    );

    const newAvgFuelEconomy =
      tripDistance && fuelUsed
        ? tripDistance / fuelUsed
        : existing.avgFuelEconomy;

    const updated = await prisma.driverPerformance.update({
      where: { driverId: req.params.driverId },
      data: {
        safetyScore: newSafetyScore,
        efficiencyScore: Math.min(100, existing.efficiencyScore + 0.5),
        tripsCompleted: existing.tripsCompleted + 1,
        avgFuelEconomy: newAvgFuelEconomy,
        ...(safetyIncident && {
          accidentsCount: existing.accidentsCount + 1,
        }),
      },
    });

    res.json(updated);
  } catch (error) {
    console.error("Update driver error:", error);
    res.status(500).json({ error: error.message });
  }
});

export default router;