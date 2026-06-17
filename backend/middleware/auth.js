const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { supabaseAdmin } = require('../utils/supabase');

module.exports = async function (req, res, next) {
  const authHeader = req.header('Authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token, authorization denied' });
  }

  const token = authHeader.split(' ')[1];

  // ── Path 1: Supabase token ────────────────────────────────────────────
  if (supabaseAdmin) {
    try {
      const { data: { user: supaUser }, error } = await supabaseAdmin.auth.getUser(token);
      if (error || !supaUser) throw new Error(error?.message || 'Invalid token');

      // Resolve Supabase UUID → MongoDB ObjectId so all routes work unchanged
      const dbUser = await User.findOne({ email: supaUser.email.toLowerCase() });
      if (!dbUser) {
        return res.status(401).json({ message: 'User not found. Please log in again.' });
      }
      req.userId = dbUser._id;
      return next();
    } catch (err) {
      return res.status(401).json({ message: 'Supabase token invalid', error: err.message });
    }
  }

  // ── Path 2: Local JWT (Developer / Mock mode) ─────────────────────────
  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'gym_tracker_super_secret_jwt_key_2026_dev'
    );
    req.userId = decoded.userId;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};
