const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Routine = require('../models/Routine');

// @route   GET api/routines
// @desc    Get all routines for the logged-in user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const routines = await Routine.find({ userId: req.userId });
    res.json(routines);
  } catch (error) {
    console.error('Fetch routines error:', error);
    res.status(500).json({ message: 'Server error fetching routines' });
  }
});

// @route   POST api/routines
// @desc    Create or update routine exercises for a day
// @access  Private
router.post('/', auth, async (req, res) => {
  const { day, exercises } = req.body;

  if (!day) {
    return res.status(400).json({ message: 'Day of the week is required' });
  }

  if (!Array.isArray(exercises)) {
    return res.status(400).json({ message: 'Exercises must be an array' });
  }

  try {
    // Upsert the routine for this user and day
    let routine = await Routine.findOne({ userId: req.userId, day });

    if (routine) {
      routine.exercises = exercises;
      routine.updatedAt = Date.now();
      await routine.save();
    } else {
      routine = new Routine({
        userId: req.userId,
        day,
        exercises
      });
      await routine.save();
    }

    res.json(routine);
  } catch (error) {
    console.error('Save routine error:', error);
    res.status(500).json({ message: 'Server error saving routine' });
  }
});

// @route   PUT api/routines/exercise/toggle
// @desc    Toggle completion of an exercise
// @access  Private
router.put('/exercise/toggle', auth, async (req, res) => {
  const { day, exerciseId, completed } = req.body;

  if (!day || !exerciseId) {
    return res.status(400).json({ message: 'Day and exerciseId are required' });
  }

  try {
    const routine = await Routine.findOne({ userId: req.userId, day });

    if (!routine) {
      return res.status(404).json({ message: 'Routine not found for this day' });
    }

    const exercise = routine.exercises.id(exerciseId);
    if (!exercise) {
      return res.status(404).json({ message: 'Exercise not found' });
    }

    exercise.completed = completed;
    routine.updatedAt = Date.now();
    await routine.save();

    res.json(routine);
  } catch (error) {
    console.error('Toggle exercise error:', error);
    res.status(500).json({ message: 'Server error toggling exercise' });
  }
});

// @route   DELETE api/routines/:day
// @desc    Delete routine for a day
// @access  Private
router.delete('/:day', auth, async (req, res) => {
  const { day } = req.params;

  try {
    const result = await Routine.findOneAndDelete({ userId: req.userId, day });
    if (!result) {
      return res.status(404).json({ message: 'No routine found for this day' });
    }
    res.json({ message: 'Routine deleted successfully', day });
  } catch (error) {
    console.error('Delete routine error:', error);
    res.status(500).json({ message: 'Server error deleting routine' });
  }
});

module.exports = router;
