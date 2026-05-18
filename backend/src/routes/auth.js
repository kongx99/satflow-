import express from 'express';
import bcrypt from 'bcryptjs';
import db from '../utils/setupDb.js';
import { authMiddleware, generateToken } from '../middleware/auth.js';

const router = express.Router();
const genId = () => 'usr_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// Register
router.post('/register', async (req, res) => {
  try {
    const { email, password, bizName } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
    if (password.length < 8) return res.status(400).json({ error: 'Password must be 8+ characters' });

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) return res.status(409).json({ error: 'Email already registered' });

    const hash = await bcrypt.hash(password, 10);
    const id = genId();
    db.prepare('INSERT INTO users (id, email, password_hash, biz_name) VALUES (?, ?, ?, ?)')
      .run(id, email, hash, bizName || 'My Business');

    const user = { id, email, bizName: bizName || 'My Business', plan: 'free' };
    const token = generateToken(user);
    res.json({ token, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!row) return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, row.password_hash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    const user = { id: row.id, email: row.email, bizName: row.biz_name, plan: row.plan, btcAddr: row.btc_addr };
    const token = generateToken(user);
    res.json({ token, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get current user
router.get('/me', authMiddleware, (req, res) => {
  const row = db.prepare('SELECT id, email, biz_name, btc_addr, plan, plan_expires_at, created_at FROM users WHERE id = ?').get(req.userId);
  if (!row) return res.status(404).json({ error: 'User not found' });
  res.json({ user: row });
});

// Update profile
router.put('/profile', authMiddleware, (req, res) => {
  const { bizName, btcAddr } = req.body;
  db.prepare('UPDATE users SET biz_name = COALESCE(?, biz_name), btc_addr = COALESCE(?, btc_addr) WHERE id = ?')
    .run(bizName || null, btcAddr || null, req.userId);
  res.json({ success: true });
});

export default router;
