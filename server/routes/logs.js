const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/auth');

const prisma = new PrismaClient();

function todayString() {
  return new Date().toISOString().split('T')[0];
}

// GET /api/logs  - all logs for the user (for charts)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const logs = await prisma.dailyLog.findMany({
      where: { userId: req.user.id },
      orderBy: { date: 'asc' },
    });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/logs/today
router.get('/today', authMiddleware, async (req, res) => {
  try {
    const log = await prisma.dailyLog.findUnique({
      where: { userId_date: { userId: req.user.id, date: todayString() } },
    });
    res.json(log);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/logs/streak
router.get('/streak', authMiddleware, async (req, res) => {
  try {
    const logs = await prisma.dailyLog.findMany({
      where: { userId: req.user.id, didGood: true },
      orderBy: { date: 'desc' },
    });

    if (logs.length === 0) return res.json({ streak: 0 });

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < logs.length; i++) {
      const logDate = new Date(logs[i].date);
      logDate.setHours(0, 0, 0, 0);

      const expected = new Date(today);
      expected.setDate(today.getDate() - i);

      if (logDate.getTime() === expected.getTime()) {
        streak++;
      } else {
        break;
      }
    }

    res.json({ streak });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/logs  - create or update today's log
router.post('/', authMiddleware, async (req, res) => {
  const { morningWeight, calories, didGood } = req.body;
  const date = todayString();

  try {
    const log = await prisma.dailyLog.upsert({
      where: { userId_date: { userId: req.user.id, date } },
      update: {
        ...(morningWeight !== undefined && { morningWeight: parseFloat(morningWeight) }),
        ...(calories !== undefined && { calories: parseInt(calories) }),
        ...(didGood !== undefined && { didGood: Boolean(didGood) }),
      },
      create: {
        userId: req.user.id,
        date,
        morningWeight: morningWeight ? parseFloat(morningWeight) : null,
        calories: calories ? parseInt(calories) : null,
        didGood: didGood ? Boolean(didGood) : false,
      },
    });

    res.json(log);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/logs/:date  - create or update a log for any past date
router.post('/:date', authMiddleware, async (req, res) => {
  const { date } = req.params;
  const { morningWeight, calories, didGood } = req.body;

  if (date > todayString()) {
    return res.status(400).json({ error: 'Cannot log future dates' });
  }

  try {
    const log = await prisma.dailyLog.upsert({
      where: { userId_date: { userId: req.user.id, date } },
      update: {
        ...(morningWeight !== undefined && { morningWeight: morningWeight ? parseFloat(morningWeight) : null }),
        ...(calories !== undefined && { calories: calories ? parseInt(calories) : null }),
        ...(didGood !== undefined && { didGood: Boolean(didGood) }),
      },
      create: {
        userId: req.user.id,
        date,
        morningWeight: morningWeight ? parseFloat(morningWeight) : null,
        calories: calories ? parseInt(calories) : null,
        didGood: didGood ? Boolean(didGood) : false,
      },
    });

    res.json(log);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
