import React, { useState } from 'react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function RoutineTracker({ routines, onSaveRoutine, onDeleteRoutine, onToggleExercise }) {
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [exerciseName, setExerciseName] = useState('');
  const [sets, setSets] = useState(3);
  const [reps, setReps] = useState(10);
  const [weight, setWeight] = useState(0);

  // Find the routine for the selected day
  const currentRoutine = routines.find(r => r.day === selectedDay) || { day: selectedDay, exercises: [] };

  const handleAddExercise = (e) => {
    e.preventDefault();
    if (!exerciseName.trim()) return;

    const newExercise = {
      name: exerciseName,
      sets: Number(sets),
      reps: Number(reps),
      weight: Number(weight),
      completed: false
    };

    const updatedExercises = [...currentRoutine.exercises, newExercise];
    onSaveRoutine(selectedDay, updatedExercises);

    // Reset form
    setExerciseName('');
    setSets(3);
    setReps(10);
    setWeight(0);
  };

  const handleDeleteExercise = (indexToDelete) => {
    const updatedExercises = currentRoutine.exercises.filter((_, index) => index !== indexToDelete);
    
    if (updatedExercises.length === 0) {
      // If no exercises left, we delete the routine day entirely
      onDeleteRoutine(selectedDay);
    } else {
      onSaveRoutine(selectedDay, updatedExercises);
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px 40px 20px', width: '95%' }} className="animate-fade">
      
      {/* Day Selector */}
      <div style={{
        display: 'flex',
        gap: '8px',
        overflowX: 'auto',
        padding: '10px 4px 15px 4px',
        marginBottom: '24px',
        scrollbarWidth: 'none'
      }}>
        {DAYS.map(day => {
          const hasWorkout = routines.some(r => r.day === day && r.exercises.length > 0);
          const isSelected = selectedDay === day;

          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              style={{
                flex: '1',
                minWidth: '100px',
                padding: '14px 10px',
                borderRadius: '12px',
                background: isSelected ? 'var(--primary-glow)' : 'rgba(15, 22, 38, 0.5)',
                color: isSelected ? 'white' : 'var(--text-secondary)',
                border: '1px solid',
                borderColor: isSelected ? 'rgba(99, 102, 241, 0.4)' : 'var(--border-light)',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '0.9rem',
                textAlign: 'center',
                transition: 'all 0.2s ease',
                boxShadow: isSelected ? '0 8px 16px rgba(99, 102, 241, 0.25)' : 'none',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span>{day.substring(0, 3)}</span>
              {hasWorkout && (
                <span style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: isSelected ? 'white' : '#818cf8'
                }}></span>
              )}
            </button>
          );
        })}
      </div>

      <div className="grid-2">
        {/* Exercises List Panel */}
        <div className="glass-panel" style={{ padding: '30px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: '700' }}>
              {selectedDay}'s Exercises
            </h3>
            {currentRoutine.exercises.length > 0 && (
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                {currentRoutine.exercises.length} exercise(s)
              </span>
            )}
          </div>

          {currentRoutine.exercises.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '60px 20px',
              color: 'var(--text-secondary)',
              border: '1px dashed var(--border-light)',
              borderRadius: '12px'
            }}>
              <span style={{ fontSize: '2rem' }}>🏋️</span>
              <p style={{ marginTop: '10px', fontWeight: '500' }}>No exercises scheduled for {selectedDay}</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Use the form on the right to log your first exercise.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {currentRoutine.exercises.map((exercise, index) => (
                <div
                  key={exercise._id || index}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '16px',
                    borderRadius: '12px',
                    background: exercise.completed ? 'rgba(16, 185, 129, 0.05)' : 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid',
                    borderColor: exercise.completed ? 'rgba(16, 185, 129, 0.15)' : 'var(--border-light)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <input
                      type="checkbox"
                      checked={exercise.completed}
                      onChange={(e) => onToggleExercise(selectedDay, exercise._id, e.target.checked)}
                      style={{
                        width: '18px',
                        height: '18px',
                        accentColor: '#10b981',
                        cursor: 'pointer'
                      }}
                    />
                    <div>
                      <div style={{
                        fontWeight: '600',
                        fontSize: '1rem',
                        textDecoration: exercise.completed ? 'line-through' : 'none',
                        color: exercise.completed ? 'var(--text-secondary)' : 'var(--text-primary)'
                      }}>
                        {exercise.name}
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        {exercise.sets} sets × {exercise.reps} reps {exercise.weight > 0 && `@ ${exercise.weight} kg`}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteExercise(index)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      fontSize: '1.1rem',
                      padding: '4px',
                      transition: 'color 0.2s'
                    }}
                    onMouseEnter={(e) => e.target.style.color = '#ef4444'}
                    onMouseLeave={(e) => e.target.style.color = 'var(--text-muted)'}
                    title="Delete Exercise"
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add Exercise Form Panel */}
        <div className="glass-panel" style={{ padding: '30px', height: 'fit-content' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: '700', marginBottom: '24px' }}>
            Add New Exercise
          </h3>

          <form onSubmit={handleAddExercise}>
            <div className="form-group">
              <label className="form-label">Exercise Name</label>
              <input
                type="text"
                className="form-input"
                value={exerciseName}
                onChange={(e) => setExerciseName(e.target.value)}
                placeholder="e.g. Bench Press, Squats, Pull-ups"
                required
              />
            </div>

            <div className="grid-3" style={{ gap: '12px', marginBottom: '24px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Sets</label>
                <input
                  type="number"
                  className="form-input"
                  value={sets}
                  onChange={(e) => setSets(Math.max(1, Number(e.target.value)))}
                  min="1"
                  required
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Reps</label>
                <input
                  type="number"
                  className="form-input"
                  value={reps}
                  onChange={(e) => setReps(Math.max(0, Number(e.target.value)))}
                  min="0"
                  required
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Weight (kg)</label>
                <input
                  type="number"
                  className="form-input"
                  value={weight}
                  onChange={(e) => setWeight(Math.max(0, Number(e.target.value)))}
                  min="0"
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%' }}>
              ➕ Add to {selectedDay}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
