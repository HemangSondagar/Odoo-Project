import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    const where = status ? { status } : {};
    const drivers = await prisma.driver.findMany({
      where,
      include: { _count: { select: { trips: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(drivers);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const driver = await prisma.driver.findUnique({
      where: { id: req.params.id },
      include: { trips: true },
    });
    if (!driver) return res.status(404).json({ error: 'Driver not found' });
    res.json(driver);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const driver = await prisma.driver.create({ data: req.body });
    res.status(201).json(driver);
  } catch (e) {
    if (e.code === 'P2002') return res.status(400).json({ error: 'Employee ID already exists' });
    res.status(500).json({ error: e.message });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };
    
    // Remove fields that shouldn't be updated
    delete updateData.id;
    delete updateData.employeeId; // Employee ID is immutable - cannot be changed
    delete updateData.createdAt;
    delete updateData.updatedAt;
    delete updateData.trips; // Remove relations
    
    // Only keep valid fields that can be updated
    const allowedFields = ['name', 'email', 'phone', 'licenseNumber', 'licenseCategory', 'licenseExpiryDate', 'status', 'safetyScore'];
    const filteredData = {};
    for (const key of allowedFields) {
      if (updateData[key] !== undefined) {
        filteredData[key] = updateData[key];
      }
    }
    
    // Convert date strings to Date objects if present
    if (filteredData.licenseExpiryDate) {
      filteredData.licenseExpiryDate = new Date(filteredData.licenseExpiryDate);
    }
    
    // Validate required fields if updating
    if (filteredData.name !== undefined && !filteredData.name.trim()) {
      return res.status(400).json({ error: 'Name is required' });
    }
    
    console.log('Updating driver:', id, 'with data:', filteredData);
    
    const driver = await prisma.driver.update({
      where: { id },
      data: filteredData,
    });
    res.json(driver);
  } catch (e) {
    console.error('Update driver error details:', {
      code: e.code,
      message: e.message,
      meta: e.meta,
      stack: e.stack,
    });
    if (e.code === 'P2025') return res.status(404).json({ error: 'Driver not found' });
    if (e.code === 'P2002') return res.status(400).json({ error: 'Employee ID already exists' });
    res.status(500).json({ error: e.message || 'Failed to update driver' });
  }
});

export default router;
