import React, { useState } from 'react';

export default function Dashboard({ user, routines, foodLogs, onToggleExercise, currentDate }) {
  const [dailyTargets, setDailyTargets] = useState({
    calories: 2000,
    protein: 150,
    carbs: 220,
    fat: 65
  });
  const [isEditingTargets, setIsEditingTargets] = useState(false);
  const [tempTargets, setTempTargets] = useState({ ...dailyTargets });
  const [showHelp, setShowHelp] = useState(() => {
    return localStorage.getItem('hide_fitpulse_guide') !== 'true';
  });

  // Get current day name (e.g., "Monday")
  const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayDateObj = new Date();
  const todayDayName = daysOfWeek[todayDateObj.getDay()];

  // Filter routines and food logs for today
  const todayRoutine = routines.find(r => r.day === todayDayName);
  
  // Calculate today's macro totals
  const todayFoodLogs = foodLogs.filter(log => log.date === currentDate);
  const totals = todayFoodLogs.reduce((acc, log) => {
    return {
      calories: acc.calories + (log.calories || 0),
      protein: acc.protein + (log.protein || 0),
      carbs: acc.carbs + (log.carbs || 0),
      fat: acc.fat + (log.fat || 0)
    };
  }, { calories: 0, protein: 0, carbs: 0, fat: 0 });

  // Calculate percentage progress
  const getPercentage = (value, target) => {
    if (!target) return 0;
    return Math.min(Math.round((value / target) * 100), 100);
  };

  const handleTargetChange = (e) => {
    const { name, value } = e.target;
    setTempTargets(prev => ({
      ...prev,
      [name]: Number(value)
    }));
  };

  const saveTargets = () => {
    setDailyTargets({ ...tempTargets });
    setIsEditingTargets(false);
  };

  const exerciseCount = todayRoutine ? todayRoutine.exercises.length : 0;
  const completedCount = todayRoutine ? todayRoutine.exercises.filter(e => e.completed).length : 0;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px 40px 20px', width: '95%' }} className="animate-fade">
      {/* Welcome Header */}
      <div className="glass-panel" style={{
        padding: '30px',
        marginBottom: '30px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '20px',
        background: 'linear-gradient(135deg, rgba(15, 22, 38, 0.8) 0%, rgba(99, 102, 241, 0.08) 100%)',
        borderColor: 'rgba(99, 102, 241, 0.2)'
      }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: '800', marginBottom: '6px' }}>
            Welcome back, {user.name}!
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Today is <strong style={{ color: '#818cf8' }}>{todayDayName}</strong>, logged in date: <strong>{currentDate}</strong>. Keep pushing your limits!
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Daily Calories</div>
            <div style={{ fontSize: '1.4rem', fontWeight: '800', color: '#f97316' }}>
              {totals.calories} <span style={{ fontSize: '0.9rem', fontWeight: '500', color: 'var(--text-secondary)' }}>/ {dailyTargets.calories} kcal</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Start Guide Card */}
      {showHelp && (
        <div className="glass-panel animate-fade" style={{
          padding: '24px',
          marginBottom: '30px',
          background: 'rgba(99, 102, 241, 0.04)',
          borderColor: 'rgba(99, 102, 241, 0.25)',
          position: 'relative'
        }}>
          <button
            onClick={() => {
              localStorage.setItem('hide_fitpulse_guide', 'true');
              setShowHelp(false);
            }}
            style={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              background: 'transparent',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              fontSize: '0.8rem',
              fontWeight: '600',
              textDecoration: 'underline'
            }}
          >
            Hide Guide
          </button>
          
          <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: '700', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            💡 Quick User Guide
          </h4>
          
          <ul style={{
            listStyle: 'none',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            fontSize: '0.9rem',
            color: 'var(--text-secondary)',
            paddingLeft: '0'
          }}>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <span style={{ fontSize: '1.1rem' }}>🏋️</span>
              <div>
                <strong>Plan Workouts</strong>: Head to the <strong>Gym Routine</strong> tab. Select a day (Monday-Sunday) and add your exercises. Ticking off exercises on either the routine tab or here on the dashboard will update your daily completion status instantly.
              </div>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <span style={{ fontSize: '1.1rem' }}>🥗</span>
              <div>
                <strong>Track Daily Diet</strong>: Go to the <strong>Food Log</strong> tab. Use the date picker to choose a day and input your meals (Breakfast, Lunch, Dinner, Snack). You can log calories and macros (Protein, Carbs, Fats) to trace exact numbers.
              </div>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <span style={{ fontSize: '1.1rem' }}>🎯</span>
              <div>
                <strong>Target Goals</strong>: View your real-time macro progress bars below. Hit <strong>Edit Targets</strong> to customize your daily calorie and macronutrient limits to match your bulk, cut, or maintenance requirements.
              </div>
            </li>
          </ul>
        </div>
      )}

      {/* Grid of Routine and Macro Progress */}
      <div className="grid-2" style={{ marginBottom: '30px' }}>
        
        {/* Workout section */}
        <div className="glass-panel" style={{ padding: '30px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
              🏋️ Today's Workout Routine
            </h3>
            {exerciseCount > 0 && (
              <span style={{
                fontSize: '0.85rem',
                padding: '4px 10px',
                borderRadius: '20px',
                background: completedCount === exerciseCount ? 'rgba(16, 185, 129, 0.15)' : 'rgba(99, 102, 241, 0.15)',
                color: completedCount === exerciseCount ? '#10b981' : '#818cf8',
                fontWeight: '600'
              }}>
                {completedCount} / {exerciseCount} Done
              </span>
            )}
          </div>

          {!todayRoutine || exerciseCount === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-secondary)' }}>
              <p style={{ fontSize: '1.5rem', marginBottom: '10px' }}>🧘</p>
              <p style={{ fontWeight: '500' }}>Rest Day scheduled for {todayDayName}</p>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                You can add exercises for {todayDayName} in the "Gym Routine" tab.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {todayRoutine.exercises.map((exercise) => (
                <div
                  key={exercise._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    borderRadius: '10px',
                    background: exercise.completed ? 'rgba(16, 185, 129, 0.05)' : 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid',
                    borderColor: exercise.completed ? 'rgba(16, 185, 129, 0.15)' : 'var(--border-light)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <input
                      type="checkbox"
                      checked={exercise.completed}
                      onChange={(e) => onToggleExercise(todayDayName, exercise._id, e.target.checked)}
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
                        fontSize: '0.95rem',
                        textDecoration: exercise.completed ? 'line-through' : 'none',
                        color: exercise.completed ? 'var(--text-secondary)' : 'var(--text-primary)'
                      }}>
                        {exercise.name}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {exercise.sets} sets × {exercise.reps} reps {exercise.weight > 0 && `@ ${exercise.weight} kg`}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Macros Summary Section */}
        <div className="glass-panel" style={{ padding: '30px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
              🥗 Daily Macro Targets
            </h3>
            {isEditingTargets ? (
              <button className="btn-primary" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={saveTargets}>
                Save
              </button>
            ) : (
              <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={() => setIsEditingTargets(true)}>
                Edit Targets
              </button>
            )}
          </div>

          {isEditingTargets ? (
            <div className="grid-2" style={{ gap: '12px' }}>
              <div className="form-group" style={{ marginBottom: '10px' }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Calories (kcal)</label>
                <input
                  type="number"
                  name="calories"
                  className="form-input"
                  value={tempTargets.calories}
                  onChange={handleTargetChange}
                  style={{ padding: '8px 12px' }}
                />
              </div>
              <div className="form-group" style={{ marginBottom: '10px' }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Protein (g)</label>
                <input
                  type="number"
                  name="protein"
                  className="form-input"
                  value={tempTargets.protein}
                  onChange={handleTargetChange}
                  style={{ padding: '8px 12px' }}
                />
              </div>
              <div className="form-group" style={{ marginBottom: '10px' }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Carbs (g)</label>
                <input
                  type="number"
                  name="carbs"
                  className="form-input"
                  value={tempTargets.carbs}
                  onChange={handleTargetChange}
                  style={{ padding: '8px 12px' }}
                />
              </div>
              <div className="form-group" style={{ marginBottom: '10px' }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Fat (g)</label>
                <input
                  type="number"
                  name="fat"
                  className="form-input"
                  value={tempTargets.fat}
                  onChange={handleTargetChange}
                  style={{ padding: '8px 12px' }}
                />
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {/* Calories Progress Bar */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '6px' }}>
                  <span style={{ fontWeight: '600' }}>Calories</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{totals.calories} / {dailyTargets.calories} kcal ({getPercentage(totals.calories, dailyTargets.calories)}%)</span>
                </div>
                <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    background: 'var(--accent-glow)',
                    width: `${getPercentage(totals.calories, dailyTargets.calories)}%`,
                    borderRadius: '4px',
                    transition: 'width 0.4s ease'
                  }}></div>
                </div>
              </div>

              {/* Protein Progress Bar */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '6px' }}>
                  <span style={{ fontWeight: '600', color: '#60a5fa' }}>Protein</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{totals.protein} / {dailyTargets.protein}g ({getPercentage(totals.protein, dailyTargets.protein)}%)</span>
                </div>
                <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    background: 'linear-gradient(90deg, #3b82f6, #60a5fa)',
                    width: `${getPercentage(totals.protein, dailyTargets.protein)}%`,
                    borderRadius: '4px',
                    transition: 'width 0.4s ease'
                  }}></div>
                </div>
              </div>

              {/* Carbs Progress Bar */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '6px' }}>
                  <span style={{ fontWeight: '600', color: '#fb7185' }}>Carbohydrates</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{totals.carbs} / {dailyTargets.carbs}g ({getPercentage(totals.carbs, dailyTargets.carbs)}%)</span>
                </div>
                <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    background: 'linear-gradient(90deg, #ec4899, #fb7185)',
                    width: `${getPercentage(totals.carbs, dailyTargets.carbs)}%`,
                    borderRadius: '4px',
                    transition: 'width 0.4s ease'
                  }}></div>
                </div>
              </div>

              {/* Fat Progress Bar */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '6px' }}>
                  <span style={{ fontWeight: '600', color: '#f59e0b' }}>Fats</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{totals.fat} / {dailyTargets.fat}g ({getPercentage(totals.fat, dailyTargets.fat)}%)</span>
                </div>
                <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    background: 'linear-gradient(90deg, #f59e0b, #fbbf24)',
                    width: `${getPercentage(totals.fat, dailyTargets.fat)}%`,
                    borderRadius: '4px',
                    transition: 'width 0.4s ease'
                  }}></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
