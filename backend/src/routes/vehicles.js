import express from "express";
import { PrismaClient } from "@prisma/client";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();
const prisma = new PrismaClient();

router.use(authMiddleware);

/* =====================================================
   ⭐ HELPER — sanitize vehicle payload (VERY IMPORTANT)
===================================================== */
function sanitizeVehicle(body) {
  const allowed = {
    name: body.name,
    vehicleType: body.vehicleType,
    status: body.status,
    region: body.region,
    maxLoadCapacity: body.maxLoadCapacity,
    odometer: body.odometer,
    acquisitionCost: body.acquisitionCost,
    acquisitionDate: body.acquisitionDate,
  };

  // numeric fields
  ["maxLoadCapacity", "odometer", "acquisitionCost"].forEach((field) => {
    if (allowed[field] === "" || allowed[field] === undefined) {
      delete allowed[field];
    } else {
      const num = Number(allowed[field]);
      if (isNaN(num)) delete allowed[field];
      else allowed[field] = num;
    }
  });

  // date
  if (allowed.acquisitionDate) {
    const date = new Date(allowed.acquisitionDate);
    if (isNaN(date.getTime())) delete allowed.acquisitionDate;
    else allowed.acquisitionDate = date;
  }

  // remove undefined
  Object.keys(allowed).forEach(
    (k) => allowed[k] === undefined && delete allowed[k]
  );

  return allowed;
}

/* =====================================================
   ⭐ GET ALL
===================================================== */
router.get("/", async (req, res) => {
  try {
    const { type, status, region } = req.query;

    const where = {};
    if (type) where.vehicleType = type;
    if (status) where.status = status;
    if (region) where.region = region;

    const vehicles = await prisma.vehicle.findMany({
      where,
      include: {
        _count: { select: { trips: true, maintenances: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(vehicles);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

/* =====================================================
   ⭐ GET ONE
===================================================== */
router.get("/:id", async (req, res) => {
  try {
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: req.params.id },
      include: {
        trips: true,
        maintenances: true,
        expenses: true,
        fuelLogs: true,
      },
    });

    if (!vehicle) return res.status(404).json({ error: "Vehicle not found" });

    res.json(vehicle);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

/* =====================================================
   ⭐ CREATE
===================================================== */
router.post("/", async (req, res) => {
  try {
    const data = sanitizeVehicle(req.body);

    // licensePlate & required fields must exist
    data.licensePlate = req.body.licensePlate;

    const vehicle = await prisma.vehicle.create({ data });
    res.status(201).json(vehicle);
  } catch (e) {
    if (e.code === "P2002")
      return res.status(400).json({ error: "License plate already exists" });

    res.status(500).json({ error: e.message });
  }
});

/* =====================================================
   ⭐ UPDATE (FINAL SAFE)
===================================================== */
router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const updateData = sanitizeVehicle(req.body);

    const vehicle = await prisma.vehicle.update({
      where: { id },
      data: updateData,
    });

    res.json(vehicle);
  } catch (e) {
    if (e.code === "P2025")
      return res.status(404).json({ error: "Vehicle not found" });

    console.error("Update vehicle error:", e);
    res.status(500).json({ error: e.message });
  }
});

/* =====================================================
   ⭐ DELETE (soft delete)
===================================================== */
router.delete("/:id", async (req, res) => {
  try {
    await prisma.vehicle.update({
      where: { id: req.params.id },
      data: { status: "out_of_service" },
    });

    res.json({ ok: true });
  } catch (e) {
    if (e.code === "P2025")
      return res.status(404).json({ error: "Vehicle not found" });

    res.status(500).json({ error: e.message });
  }
});

export default router;