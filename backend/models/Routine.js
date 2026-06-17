const mongoose = require('mongoose');

const ExerciseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  sets: {
    type: Number,
    required: true,
    min: 1
  },
  reps: {
    type: Number,
    required: true,
    min: 0
  },
  weight: {
    type: Number,
    default: 0,
    min: 0
  },
  completed: {
    type: Boolean,
    default: false
  }
});

const RoutineSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  day: {
    type: String,
    required: true,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  },
  exercises: [ExerciseSchema],
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index to ensure a user has only one routine document per day of the week
RoutineSchema.index({ userId: 1, day: 1 }, { unique: true });

module.exports = mongoose.model('Routine', RoutineSchema);
