import React, { useState, useEffect } from 'react';
import { supabase, supabaseConfigured } from './supabaseClient';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import RoutineTracker from './components/RoutineTracker';
import FoodLogger from './components/FoodLogger';

const API_BASE = 'http://localhost:5000/api';

export default function App() {
  const [user, setUser]         = useState(null);
  const [token, setToken]       = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentDate, setCurrentDate] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  });
  const [routines, setRoutines]   = useState([]);
  const [foodLogs, setFoodLogs]   = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // ── 1. Boot: restore session from localStorage OR handle Supabase OAuth redirect ──
  useEffect(() => {
    const boot = async () => {
      // A) Handle Supabase OAuth redirect (URL contains #access_token after Google login)
      if (supabase) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          await handleSupabaseSession(session);
          setIsLoading(false);
          return;
        }

        // Listen for future auth state changes (e.g. sign-in / sign-out)
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
          if (session) {
            await handleSupabaseSession(session);
          } else {
            clearSession();
          }
        });

        // Clean up listener on unmount
        return () => subscription?.unsubscribe();
      }

      // B) Restore local JWT session (mock/developer mode)
      const savedToken = localStorage.getItem('token');
      const savedUser  = localStorage.getItem('user');
      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      }
      setIsLoading(false);
    };

    boot();
  }, []);

  // ── 2. Fetch data when user is authenticated ──────────────────────────
  useEffect(() => {
    if (user && token) {
      fetchRoutines();
      fetchFoodLogs(currentDate);
    }
  }, [user, token]);

  useEffect(() => {
    if (user && token && currentDate) fetchFoodLogs(currentDate);
  }, [currentDate]);

  // ── Supabase session handler ──────────────────────────────────────────
  const handleSupabaseSession = async (session) => {
    try {
      // Sync Supabase user into our MongoDB and get back a profile
      const res = await fetch(`${API_BASE}/auth/supabase-sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ access_token: session.access_token })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      // Store for API calls (we use the Supabase access_token directly)
      setToken(session.access_token);
      setUser(data.user);
      // Don't persist to localStorage — Supabase manages its own session storage
    } catch (err) {
      console.error('Supabase session sync error:', err);
    }
  };

  const clearSession = () => {
    setUser(null);
    setToken(null);
    setRoutines([]);
    setFoodLogs([]);
  };

  // ── API Helpers ───────────────────────────────────────────────────────
  const authHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  });

  const fetchRoutines = async () => {
    try {
      const res = await fetch(`${API_BASE}/routines`, { headers: authHeaders() });
      if (res.ok) setRoutines(await res.json());
    } catch (err) { console.error('Fetch routines:', err); }
  };

  const fetchFoodLogs = async (date) => {
    try {
      const res = await fetch(`${API_BASE}/food?date=${date}`, { headers: authHeaders() });
      if (res.ok) setFoodLogs(await res.json());
    } catch (err) { console.error('Fetch food:', err); }
  };

  // ── Auth Actions ──────────────────────────────────────────────────────
  const handleMockLogin = async (email, name) => {
    try {
      const res = await fetch(`${API_BASE}/auth/mock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name })
      });
      const data = await res.json();
      if (!res.ok) { alert(data.message || 'Login failed.'); return; }
      localStorage.setItem('token', data.token);
      localStorage.setItem('user',  JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
    } catch (err) { alert('Network error during login.'); }
  };

  const handleLogout = async () => {
    if (supabase && supabaseConfigured) await supabase.auth.signOut();
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    clearSession();
    setActiveTab('dashboard');
  };

  // ── Routine Actions ───────────────────────────────────────────────────
  const handleSaveRoutine = async (day, exercises) => {
    try {
      const res = await fetch(`${API_BASE}/routines`, {
        method: 'POST', headers: authHeaders(),
        body: JSON.stringify({ day, exercises })
      });
      if (res.ok) {
        const updated = await res.json();
        setRoutines(prev => {
          const idx = prev.findIndex(r => r.day === day);
          if (idx > -1) { const c = [...prev]; c[idx] = updated; return c; }
          return [...prev, updated];
        });
      }
    } catch (err) { console.error('Save routine:', err); }
  };

  const handleDeleteRoutine = async (day) => {
    try {
      const res = await fetch(`${API_BASE}/routines/${day}`, { method: 'DELETE', headers: authHeaders() });
      if (res.ok) setRoutines(prev => prev.filter(r => r.day !== day));
    } catch (err) { console.error('Delete routine:', err); }
  };

  const handleToggleExercise = async (day, exerciseId, completed) => {
    // Optimistic update
    setRoutines(prev => prev.map(r =>
      r.day === day
        ? { ...r, exercises: r.exercises.map(e => e._id === exerciseId ? { ...e, completed } : e) }
        : r
    ));
    try {
      const res = await fetch(`${API_BASE}/routines/exercise/toggle`, {
        method: 'PUT', headers: authHeaders(),
        body: JSON.stringify({ day, exerciseId, completed })
      });
      if (!res.ok) fetchRoutines(); // Revert on failure
    } catch (err) { fetchRoutines(); }
  };

  // ── Food Actions ──────────────────────────────────────────────────────
  const handleLogFood = async (newFood) => {
    try {
      const res = await fetch(`${API_BASE}/food`, {
        method: 'POST', headers: authHeaders(),
        body: JSON.stringify(newFood)
      });
      if (res.ok) {
        const logged = await res.json();
        setFoodLogs(prev => [...prev, logged]);
      }
    } catch (err) { console.error('Log food:', err); }
  };

  const handleDeleteFood = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/food/${id}`, { method: 'DELETE', headers: authHeaders() });
      if (res.ok) setFoodLogs(prev => prev.filter(log => log._id !== id));
    } catch (err) { console.error('Delete food:', err); }
  };

  // ── Loading screen ────────────────────────────────────────────────────
  if (isLoading) return (
    <div style={{ minHeight:'100vh', display:'flex', justifyContent:'center', alignItems:'center',
      flexDirection:'column', gap:'16px', background:'var(--bg-darker)', color:'white' }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <div style={{ border:'4px solid rgba(99,102,241,0.1)', borderLeft:'4px solid #6366f1',
        borderRadius:'50%', width:'40px', height:'40px', animation:'spin 1s linear infinite' }} />
      <p style={{ fontFamily:'var(--font-display)', fontWeight:600 }}>Loading FitPulse…</p>
    </div>
  );

  // ── Unauthenticated ───────────────────────────────────────────────────
  if (!user) return (
    <LandingPage
      onMockLogin={handleMockLogin}
    />
  );

  // ── Authenticated app ─────────────────────────────────────────────────
  return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column' }}>
      <Navbar user={user} logout={handleLogout} activeTab={activeTab} setActiveTab={setActiveTab} />
      <main style={{ flex:1 }}>
        {activeTab === 'dashboard' && (
          <Dashboard user={user} routines={routines} foodLogs={foodLogs}
            onToggleExercise={handleToggleExercise} currentDate={currentDate} />
        )}
        {activeTab === 'routine' && (
          <RoutineTracker routines={routines} onSaveRoutine={handleSaveRoutine}
            onDeleteRoutine={handleDeleteRoutine} onToggleExercise={handleToggleExercise} />
        )}
        {activeTab === 'food' && (
          <FoodLogger foodLogs={foodLogs} onLogFood={handleLogFood}
            onDeleteFood={handleDeleteFood} currentDate={currentDate} setCurrentDate={setCurrentDate} />
        )}
      </main>
    </div>
  );
}
