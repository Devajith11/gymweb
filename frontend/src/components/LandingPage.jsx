import React, { useState } from 'react';
import { supabase, supabaseConfigured } from '../supabaseClient';

export default function LandingPage({ onMockLogin, onSupabaseLogin }) {
  const [mockName, setMockName]   = useState('Demo Athlete');
  const [mockEmail, setMockEmail] = useState('athlete@fitpulse.dev');
  const [showMock, setShowMock]   = useState(false);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');

  /* ── Google Sign-In via Supabase OAuth ─────────────────────────── */
  const handleGoogleLogin = async () => {
    if (!supabase) return;
    setLoading(true);
    setError('');
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin   // Supabase sends user back here after Google
        }
      });
      if (error) throw error;
      // Browser will redirect to Google — no further action needed here
    } catch (err) {
      setError(err.message || 'Google login failed.');
      setLoading(false);
    }
  };

  /* ── Mock / Developer login ─────────────────────────────────────── */
  const handleMockSubmit = (e) => {
    e.preventDefault();
    if (!mockName.trim() || !mockEmail.trim()) return;
    onMockLogin(mockEmail, mockName);
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '40px 20px',
      position: 'relative'
    }}>
      {/* Ambient background blobs */}
      <div style={{ position:'absolute', top:'20%', left:'10%', width:'300px', height:'300px',
        background:'rgba(99,102,241,0.15)', filter:'blur(100px)', borderRadius:'50%', pointerEvents:'none' }} />
      <div style={{ position:'absolute', bottom:'20%', right:'10%', width:'300px', height:'300px',
        background:'rgba(236,72,153,0.1)', filter:'blur(100px)', borderRadius:'50%', pointerEvents:'none' }} />

      <div style={{ maxWidth:'900px', width:'100%', textAlign:'center', zIndex:1 }} className="animate-fade">

        {/* Hero */}
        <h1 style={{
          fontFamily: 'var(--font-display)', fontSize:'3.5rem', fontWeight:800,
          letterSpacing:'-0.03em', marginBottom:'16px',
          background:'linear-gradient(135deg,#ffffff 30%,#a5b4fc 100%)',
          WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent'
        }}>
          Fuel Your Fitness. Track Your Focus.
        </h1>
        <p style={{ fontSize:'1.2rem', color:'var(--text-secondary)', maxWidth:'600px',
          margin:'0 auto 40px auto', lineHeight:'1.6' }}>
          A premium workspace to log daily gym routines, hit macro goals, and monitor your nutrition.
        </p>

        {/* Feature cards */}
        <div className="grid-3" style={{ marginBottom:'50px' }}>
          {[
            { icon:'🏋️', color:'#3b82f6', bg:'rgba(59,130,246,0.15)', title:'Daily Routine Log',
              desc:'Plan weekly workout routines and check off exercises as you finish sets and reps.' },
            { icon:'🥗', color:'#f97316', bg:'rgba(249,115,22,0.15)',  title:'Diet & Macros',
              desc:'Log meals by category and calculate calorie intake with protein, carb and fat breakdowns.' },
            { icon:'📊', color:'#10b981', bg:'rgba(16,185,129,0.15)', title:'Fitness Progress',
              desc:'Real-time progress bars tracking daily nutrition targets and workout completion.' }
          ].map(c => (
            <div key={c.title} className="glass-panel" style={{ padding:'30px', textAlign:'left' }}>
              <div style={{ background:c.bg, width:'48px', height:'48px', borderRadius:'12px',
                display:'flex', alignItems:'center', justifyContent:'center',
                marginBottom:'20px', color:c.color, fontSize:'1.5rem' }}>
                {c.icon}
              </div>
              <h3 style={{ fontFamily:'var(--font-display)', fontSize:'1.2rem', marginBottom:'8px' }}>{c.title}</h3>
              <p style={{ color:'var(--text-secondary)', fontSize:'0.9rem', lineHeight:'1.5' }}>{c.desc}</p>
            </div>
          ))}
        </div>

        {/* ── Login Card ───────────────────────────────────────────── */}
        <div className="glass-panel" style={{
          maxWidth:'440px', margin:'0 auto', padding:'40px',
          boxShadow:'0 20px 40px rgba(0,0,0,0.3)',
          border:'1px solid rgba(99,102,241,0.2)'
        }}>
          <h2 style={{ fontFamily:'var(--font-display)', fontSize:'1.5rem', marginBottom:'24px' }}>
            Get Started
          </h2>

          {/* Error banner */}
          {error && (
            <div style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)',
              borderRadius:'8px', padding:'12px', marginBottom:'16px',
              fontSize:'0.85rem', color:'#ef4444' }}>
              ⚠️ {error}
            </div>
          )}

          {/* ── Supabase Google button ── */}
          {supabaseConfigured ? (
            <>
              <button
                onClick={handleGoogleLogin}
                disabled={loading}
                style={{
                  width:'100%', display:'flex', alignItems:'center', justifyContent:'center',
                  gap:'12px', padding:'13px 20px', borderRadius:'10px',
                  background:'white', border:'1px solid rgba(255,255,255,0.15)',
                  color:'#1f2937', fontWeight:'600', fontSize:'0.95rem',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  boxShadow:'0 4px 12px rgba(0,0,0,0.25)',
                  transition:'all 0.2s ease',
                  opacity: loading ? 0.7 : 1
                }}
                onMouseEnter={e => { if(!loading) e.currentTarget.style.transform='translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform='translateY(0)'; }}
              >
                {/* Google logo SVG */}
                <svg width="20" height="20" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                {loading ? 'Redirecting to Google…' : 'Continue with Google'}
              </button>

              <div style={{ display:'flex', alignItems:'center', margin:'20px 0' }}>
                <hr style={{ flex:1, border:'none', borderTop:'1px solid var(--border-light)' }} />
                <span style={{ padding:'0 12px', fontSize:'0.8rem', color:'var(--text-muted)' }}>OR</span>
                <hr style={{ flex:1, border:'none', borderTop:'1px solid var(--border-light)' }} />
              </div>
            </>
          ) : (
            /* Supabase not configured — show setup notice */
            <div style={{ background:'rgba(245,158,11,0.08)', border:'1px solid rgba(245,158,11,0.25)',
              borderRadius:'10px', padding:'16px', marginBottom:'20px',
              fontSize:'0.85rem', color:'#f59e0b', textAlign:'left', lineHeight:'1.6' }}>
              <strong>🔑 Supabase not yet connected.</strong><br />
              Add your <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to{' '}
              <code>frontend/.env</code> to enable Google Sign-In.
              <br /><br />
              For now, use the Developer Sandbox below ↓
            </div>
          )}

          {/* ── Developer / Mock login ── */}
          {!showMock ? (
            <button
              className={supabaseConfigured ? 'btn-secondary' : 'btn-primary'}
              style={{ width:'100%' }}
              onClick={() => setShowMock(true)}
            >
              🚀 {supabaseConfigured ? 'Use Developer Sandbox' : 'Open Developer Login'}
            </button>
          ) : (
            <form onSubmit={handleMockSubmit} style={{ textAlign:'left' }} className="animate-fade">
              <div className="form-group">
                <label className="form-label">Your Name</label>
                <input type="text" className="form-input" value={mockName}
                  onChange={e => setMockName(e.target.value)} placeholder="e.g. John Doe" required />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input type="email" className="form-input" value={mockEmail}
                  onChange={e => setMockEmail(e.target.value)} placeholder="e.g. john@example.com" required />
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
                <button type="submit" className="btn-primary" style={{ width:'100%' }}>
                  Login to Sandbox
                </button>
                <button type="button" className="btn-secondary" style={{ width:'100%' }}
                  onClick={() => setShowMock(false)}>
                  ← Back
                </button>
              </div>
            </form>
          )}
        </div>

        <p style={{ marginTop:'24px', fontSize:'0.8rem', color:'var(--text-muted)' }}>
          By signing in, you agree to use this app responsibly. Your data stays in your local database.
        </p>
      </div>
    </div>
  );
}
