import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// Get expense budget for vehicle
router.get('/budget/:vehicleId', authenticate, async (req, res) => {
  try {
    const { vehicleId } = req.params;
    const month = req.query.month || new Date().toISOString().slice(0, 7);

    const budgets = await prisma.expenseBudget.findMany({
      where: { vehicleId, month },
    });

    res.json(budgets);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create budget
router.post('/budget', authenticate, async (req, res) => {
  try {
    const { vehicleId, month, budget, category } = req.body;

    const existing = await prisma.expenseBudget.findFirst({
      where: { vehicleId, month, category },
    });

    if (existing) {
      return res.status(400).json({ error: 'Budget already exists for this period and category' });
    }

    const newBudget = await prisma.expenseBudget.create({
      data: { vehicleId, month, budget, category },
    });

    res.json(newBudget);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get budget vs actual spending
router.get('/analysis/:vehicleId', authenticate, async (req, res) => {
  try {
    const { vehicleId } = req.params;
    const month = req.query.month || new Date().toISOString().slice(0, 7);

    const budgets = await prisma.expenseBudget.findMany({
      where: { vehicleId, month },
    });

    const expenses = await prisma.expense.findMany({
      where: {
        vehicleId,
        date: {
          gte: new Date(`${month}-01`),
          lte: new Date(`${month}-31`),
        },
      },
    });

    // Calculate spending by category
    const analysis = budgets.map((b) => {
      const categoryExpenses = expenses.filter((e) => e.expenseType === b.category);
      const spent = categoryExpenses.reduce((sum, e) => sum + e.amount, 0);
      const percentageUsed = (spent / b.budget) * 100;

      return {
        category: b.category,
        budgetAmount: b.budget,
        spent: spent.toFixed(2),
        remaining: (b.budget - spent).toFixed(2),
        percentageUsed: percentageUsed.toFixed(1),
        status: spent > b.budget ? 'over_budget' : percentageUsed > 80 ? 'warning' : 'on_track',
      };
    });

    const totalBudget = budgets.reduce((sum, b) => sum + b.budget, 0);
    const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);

    res.json({
      month,
      totalBudget,
      totalSpent: totalSpent.toFixed(2),
      remaining: (totalBudget - totalSpent).toFixed(2),
      analysis,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
