import React, { useState } from 'react';

export default function FoodLogger({ foodLogs, onLogFood, onDeleteFood, currentDate, setCurrentDate }) {
  const [mealType, setMealType] = useState('Breakfast');
  const [foodName, setFoodName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');

  // Filter logs for the selected date
  const selectedDateLogs = foodLogs.filter(log => log.date === currentDate);

  // Group logs by meal type
  const meals = {
    Breakfast: selectedDateLogs.filter(log => log.mealType === 'Breakfast'),
    Lunch: selectedDateLogs.filter(log => log.mealType === 'Lunch'),
    Dinner: selectedDateLogs.filter(log => log.mealType === 'Dinner'),
    Snack: selectedDateLogs.filter(log => log.mealType === 'Snack')
  };

  // Calculate totals
  const totals = selectedDateLogs.reduce((acc, log) => {
    return {
      calories: acc.calories + (log.calories || 0),
      protein: acc.protein + (log.protein || 0),
      carbs: acc.carbs + (log.carbs || 0),
      fat: acc.fat + (log.fat || 0)
    };
  }, { calories: 0, protein: 0, carbs: 0, fat: 0 });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!foodName.trim() || !calories) return;

    const newFood = {
      date: currentDate,
      mealType,
      name: foodName,
      calories: Number(calories),
      protein: Number(protein || 0),
      carbs: Number(carbs || 0),
      fat: Number(fat || 0)
    };

    onLogFood(newFood);

    // Reset inputs
    setFoodName('');
    setCalories('');
    setProtein('');
    setCarbs('');
    setFat('');
  };

  const getMealBadgeStyle = (type) => {
    const base = {
      padding: '4px 10px',
      borderRadius: '20px',
      fontSize: '0.75rem',
      fontWeight: '600'
    };

    switch (type) {
      case 'Breakfast': return { ...base, background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8' };
      case 'Lunch': return { ...base, background: 'rgba(52, 211, 153, 0.15)', color: '#34d399' };
      case 'Dinner': return { ...base, background: 'rgba(167, 139, 250, 0.15)', color: '#a78bfa' };
      default: return { ...base, background: 'rgba(251, 146, 60, 0.15)', color: '#fb923c' };
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px 40px 20px', width: '95%' }} className="animate-fade">
      
      {/* Date Picker & Summary Panel */}
      <div className="glass-panel" style={{
        padding: '24px 30px',
        marginBottom: '30px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontWeight: '600', color: 'var(--text-secondary)' }}>Log Date:</span>
          <input
            type="date"
            className="form-input"
            value={currentDate}
            onChange={(e) => setCurrentDate(e.target.value)}
            style={{ width: 'auto', padding: '8px 12px' }}
          />
        </div>

        {/* Nutritional Summary cards */}
        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Calories</div>
            <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#f97316' }}>{totals.calories} kcal</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Protein</div>
            <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#60a5fa' }}>{totals.protein} g</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Carbs</div>
            <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#fb7185' }}>{totals.carbs} g</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Fats</div>
            <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#f59e0b' }}>{totals.fat} g</div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        {/* Meal Logs Panel */}
        <div className="glass-panel" style={{ padding: '30px' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: '700', marginBottom: '24px' }}>
            Dietary Journal
          </h3>

          {selectedDateLogs.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '60px 20px',
              color: 'var(--text-secondary)',
              border: '1px dashed var(--border-light)',
              borderRadius: '12px'
            }}>
              <span style={{ fontSize: '2rem' }}>🍎</span>
              <p style={{ marginTop: '10px', fontWeight: '500' }}>No meals logged for this date</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Use the logging terminal on the right to enter food items.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {Object.entries(meals).map(([type, items]) => {
                if (items.length === 0) return null;

                return (
                  <div key={type} style={{
                    borderBottom: '1px solid var(--border-light)',
                    paddingBottom: '16px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                      <span style={getMealBadgeStyle(type)}>{type}</span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {items.reduce((sum, item) => sum + item.calories, 0)} kcal
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {items.map(item => (
                        <div
                          key={item._id}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '10px 14px',
                            background: 'rgba(255, 255, 255, 0.01)',
                            border: '1px solid var(--border-light)',
                            borderRadius: '8px',
                            fontSize: '0.9rem'
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: '600' }}>{item.name}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                              {item.calories} kcal • P: {item.protein}g • C: {item.carbs}g • F: {item.fat}g
                            </div>
                          </div>
                          <button
                            onClick={() => onDeleteFood(item._id)}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              color: 'var(--text-muted)',
                              cursor: 'pointer',
                              padding: '4px',
                              fontSize: '1rem',
                              transition: 'color 0.2s'
                            }}
                            onMouseEnter={(e) => e.target.style.color = '#ef4444'}
                            onMouseLeave={(e) => e.target.style.color = 'var(--text-muted)'}
                          >
                            🗑️
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Log Meal Form Panel */}
        <div className="glass-panel" style={{ padding: '30px', height: 'fit-content' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: '700', marginBottom: '24px' }}>
            Log Food Item
          </h3>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Meal Type</label>
              <select
                className="form-select"
                value={mealType}
                onChange={(e) => setMealType(e.target.value)}
              >
                <option value="Breakfast">Breakfast</option>
                <option value="Lunch">Lunch</option>
                <option value="Dinner">Dinner</option>
                <option value="Snack">Snack / Other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Food Item / Meal Name</label>
              <input
                type="text"
                className="form-input"
                value={foodName}
                onChange={(e) => setFoodName(e.target.value)}
                placeholder="e.g. Oatmeal with Whey, Grilled Chicken"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Energy (calories / kcal)</label>
              <input
                type="number"
                className="form-input"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                placeholder="e.g. 350"
                min="0"
                required
              />
            </div>

            <div style={{
              borderTop: '1px solid var(--border-light)',
              paddingTop: '20px',
              marginTop: '10px'
            }}>
              <span className="form-label" style={{ marginBottom: '14px', display: 'block' }}>Macros (Optional)</span>
              
              <div className="grid-3" style={{ gap: '10px', marginBottom: '24px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.75rem' }}>Protein (g)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={protein}
                    onChange={(e) => setProtein(e.target.value)}
                    placeholder="0"
                    min="0"
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.75rem' }}>Carbs (g)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={carbs}
                    onChange={(e) => setCarbs(e.target.value)}
                    placeholder="0"
                    min="0"
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.75rem' }}>Fat (g)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={fat}
                    onChange={(e) => setFat(e.target.value)}
                    placeholder="0"
                    min="0"
                  />
                </div>
              </div>
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%' }}>
              🥗 Log Food
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
