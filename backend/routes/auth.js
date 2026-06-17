const express = require('express');
const router  = express.Router();
const jwt     = require('jsonwebtoken');
const User    = require('../models/User');
const { supabaseAdmin, supabaseConfigured } = require('../utils/supabase');

const generateToken = (userId) =>
  jwt.sign(
    { userId },
    process.env.JWT_SECRET || 'gym_tracker_super_secret_jwt_key_2026_dev',
    { expiresIn: '7d' }
  );

// ── GET /api/auth/config ──────────────────────────────────────────────────
// Tells the frontend whether Supabase is properly configured
router.get('/config', (_req, res) => {
  res.json({ supabaseConfigured });
});

// ── POST /api/auth/supabase-sync ──────────────────────────────────────────
// Called once after Supabase OAuth to sync the user into MongoDB
router.post('/supabase-sync', async (req, res) => {
  if (!supabaseAdmin) {
    return res.status(503).json({ message: 'Supabase is not configured on the server.' });
  }

  const { access_token } = req.body;
  if (!access_token) return res.status(400).json({ message: 'access_token is required' });

  try {
    const { data: { user: supaUser }, error } = await supabaseAdmin.auth.getUser(access_token);
    if (error || !supaUser) throw new Error(error?.message || 'Invalid token');

    const email   = supaUser.email.toLowerCase();
    const name    = supaUser.user_metadata?.full_name
                 || supaUser.user_metadata?.name
                 || email.split('@')[0];
    const picture = supaUser.user_metadata?.avatar_url
                 || supaUser.user_metadata?.picture
                 || '';

    // Upsert into MongoDB
    let dbUser = await User.findOne({ email });
    if (!dbUser) {
      dbUser = await User.create({ googleId: supaUser.id, email, name, picture });
    } else {
      dbUser.picture = picture || dbUser.picture;
      dbUser.name    = name   || dbUser.name;
      await dbUser.save();
    }

    // Return the Supabase access_token — frontend sends it as Bearer on every API call
    res.json({
      token: access_token,
      user: { id: dbUser._id, name: dbUser.name, email: dbUser.email, picture: dbUser.picture }
    });
  } catch (err) {
    console.error('Supabase sync error:', err.message);
    res.status(401).json({ message: 'Failed to sync Supabase user', error: err.message });
  }
});

// ── POST /api/auth/mock ───────────────────────────────────────────────────
// Developer sandbox login — no Supabase required
router.post('/mock', async (req, res) => {
  const { email, name } = req.body;
  if (!email || !name) return res.status(400).json({ message: 'Name and email are required' });

  try {
    let user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      user = await User.create({
        email: email.toLowerCase(),
        name,
        picture: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'
      });
    }
    const token = generateToken(user._id);
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, picture: user.picture } });
  } catch (err) {
    console.error('Mock auth error:', err.message);
    res.status(500).json({ message: 'Server error during mock login' });
  }
});

module.exports = router;
