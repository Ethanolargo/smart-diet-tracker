const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/auth');

const prisma = new PrismaClient();

// GET /api/profile
router.get('/', authMiddleware, async (req, res) => {
  try {
    const profile = await prisma.profile.findUnique({
      where: { userId: req.user.id },
    });
    res.json(profile);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/profile  (create on first setup)
router.post('/', authMiddleware, async (req, res) => {
  const { heightFeet, heightInches, startWeight, goalWeight, age, gender, activityLevel, goal, bodyFat } = req.body;

  if (!heightFeet || heightInches === undefined || !startWeight || !goalWeight || !age || !gender || !activityLevel || !goal)
    return res.status(400).json({ error: 'All required fields must be filled' });

  try {
    const existing = await prisma.profile.findUnique({ where: { userId: req.user.id } });
    if (existing) return res.status(409).json({ error: 'Profile already exists' });

    const profile = await prisma.profile.create({
      data: {
        userId: req.user.id,
        heightFeet: parseInt(heightFeet),
        heightInches: parseInt(heightInches),
        startWeight: parseFloat(startWeight),
        goalWeight: parseFloat(goalWeight),
        age: parseInt(age),
        gender,
        activityLevel,
        goal,
        bodyFat: bodyFat ? parseFloat(bodyFat) : null,
      },
    });

    res.status(201).json(profile);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/profile  (update from profile page)
router.put('/', authMiddleware, async (req, res) => {
  const { heightFeet, heightInches, startWeight, goalWeight, age, gender, activityLevel, goal, bodyFat } = req.body;

  try {
    const profile = await prisma.profile.update({
      where: { userId: req.user.id },
      data: {
        ...(heightFeet !== undefined && { heightFeet: parseInt(heightFeet) }),
        ...(heightInches !== undefined && { heightInches: parseInt(heightInches) }),
        ...(startWeight !== undefined && { startWeight: parseFloat(startWeight) }),
        ...(goalWeight !== undefined && { goalWeight: parseFloat(goalWeight) }),
        ...(age !== undefined && { age: parseInt(age) }),
        ...(gender !== undefined && { gender }),
        ...(activityLevel !== undefined && { activityLevel }),
        ...(goal !== undefined && { goal }),
        bodyFat: bodyFat ? parseFloat(bodyFat) : null,
      },
    });

    res.json(profile);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
