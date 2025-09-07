const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const config = require('../config');

const User = require('../models/User');
const { sendEmail } = require('../utils/sendEmail');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS || 10);
const OTP_EXPIRES_MIN = Number(process.env.OTP_EXPIRES_MIN || 10);

// helper: create token
function createToken(user) {
  return jwt.sign(
    { id: user._id, username: user.username, email: user.email },
    config.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

// SIGNUP
router.post('/signup', async (req, res) => {
  try {
    console.log('📝 Signup attempt:', { username: req.body.username, email: req.body.email });
    const { name, username, email, password, confirmPassword } = req.body;
    if (!name || !username || !email || !password || !confirmPassword) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords don't match" });
    }

    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) {
      console.log('❌ User already exists:', { email, username });
      return res.status(409).json({ message: 'User already exists' });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const newUser = await User.create({ name, username, email, passwordHash });
    console.log('✅ New user created:', { id: newUser._id, username: newUser.username });

    const token = createToken(newUser);
    // Return token and user (omit sensitive fields)
    res.json({
      token,
      user: { id: newUser._id, name: newUser.name, username: newUser.username, email: newUser.email }
    });
  } catch (err) {
    console.error('❌ Signup error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// LOGIN (accepts username OR email)
router.post('/login', async (req, res) => {
  try {
    console.log('🔐 Login attempt:', { identifier: req.body.identifier });
    const { identifier, password } = req.body; // identifier can be username or email
    if (!identifier || !password) return res.status(400).json({ message: 'Missing fields' });

    const user = await User.findOne({ $or: [{ email: identifier }, { username: identifier }] });
    if (!user) {
      console.log('❌ User not found for identifier:', identifier);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    console.log('👤 User found:', { id: user._id, username: user.username, email: user.email });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      console.log('❌ Password mismatch for user:', user.username);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = createToken(user);
    console.log('✅ Login successful for user:', user.username);
    res.json({
      token,
      user: { id: user._id, name: user.name, username: user.username, email: user.email }
    });
  } catch (err) {
    console.error('❌ Login error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// FORGOT PASSWORD (send OTP)
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email required' });

    const user = await User.findOne({ email });
    if (!user) {
      // For security, return 200 even if email not found to avoid enumeration
      return res.json({ message: 'If the email exists, an OTP has been sent' });
    }

    // generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpHash = await bcrypt.hash(otp, SALT_ROUNDS);
    const expiresAt = new Date(Date.now() + OTP_EXPIRES_MIN * 60 * 1000);

    user.resetOTPHash = otpHash;
    user.resetOTPExpiresAt = expiresAt;
    await user.save();

    const html = `
      <p>Your OTP for password reset is: <b>${otp}</b></p>
      <p>It will expire in ${OTP_EXPIRES_MIN} minutes.</p>
    `;

    const result = await sendEmail(user.email, 'Password reset OTP', html);

    res.json({ message: 'If the email exists, an OTP has been sent', preview: result.previewUrl || null });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// RESET PASSWORD (verify OTP then set new password)
router.post('/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword, confirmPassword } = req.body;
    if (!email || !otp || !newPassword || !confirmPassword) {
      return res.status(400).json({ message: 'Missing fields' });
    }
    if (newPassword !== confirmPassword) return res.status(400).json({ message: "Passwords don't match" });

    const user = await User.findOne({ email });
    if (!user || !user.resetOTPHash || !user.resetOTPExpiresAt) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    if (new Date() > user.resetOTPExpiresAt) {
      user.resetOTPHash = null;
      user.resetOTPExpiresAt = null;
      await user.save();
      return res.status(400).json({ message: 'OTP expired' });
    }

    const otpOk = await bcrypt.compare(otp, user.resetOTPHash);
    if (!otpOk) return res.status(400).json({ message: 'Invalid OTP' });

    const newHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
    user.passwordHash = newHash;
    user.resetOTPHash = null;
    user.resetOTPExpiresAt = null;
    await user.save();

    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET PROFILE (protected route)
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-passwordHash -resetOTPHash -resetOTPExpiresAt');
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    res.json({ user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
