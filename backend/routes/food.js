const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const FoodLog = require('../models/FoodLog');

// @route   GET api/food
// @desc    Get all food logs for a user on a specific date
// @access  Private
router.get('/', auth, async (req, res) => {
  const { date } = req.query;

  if (!date) {
    return res.status(400).json({ message: 'Date (YYYY-MM-DD) query parameter is required' });
  }

  try {
    const foodLogs = await FoodLog.find({ userId: req.userId, date });
    res.json(foodLogs);
  } catch (error) {
    console.error('Fetch food logs error:', error);
    res.status(500).json({ message: 'Server error fetching food logs' });
  }
});

// @route   POST api/food
// @desc    Add a food log entry
// @access  Private
router.post('/', auth, async (req, res) => {
  const { date, mealType, name, calories, protein, carbs, fat } = req.body;

  // Validate request
  if (!date || !mealType || !name || calories === undefined) {
    return res.status(400).json({ 
      message: 'Date, mealType, food name, and calories are required' 
    });
  }

  try {
    const newFoodEntry = new FoodLog({
      userId: req.userId,
      date,
      mealType,
      name,
      calories: Number(calories),
      protein: Number(protein || 0),
      carbs: Number(carbs || 0),
      fat: Number(fat || 0)
    });

    const foodEntry = await newFoodEntry.save();
    res.status(210 || 201).json(foodEntry); // Returning status 201 Created
  } catch (error) {
    console.error('Log food error:', error);
    res.status(500).json({ message: 'Server error logging food entry' });
  }
});

// @route   DELETE api/food/:id
// @desc    Delete a food log entry
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const foodLog = await FoodLog.findOne({ _id: req.params.id, userId: req.userId });

    if (!foodLog) {
      return res.status(404).json({ message: 'Food log entry not found or unauthorized' });
    }

    await FoodLog.findByIdAndDelete(req.params.id);
    res.json({ message: 'Food log entry removed', id: req.params.id });
  } catch (error) {
    console.error('Delete food log error:', error);
    res.status(500).json({ message: 'Server error deleting food log entry' });
  }
});

module.exports = router;
