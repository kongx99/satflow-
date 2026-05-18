import express from 'express';
import db from '../utils/setupDb.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();
const genId = () => 'pmt_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// Get all payments
router.get('/', authMiddleware, (req, res) => {
  const rows = db.prepare('SELECT * FROM payments WHERE user_id = ? ORDER BY created_at DESC').all(req.userId);
  res.json({ payments: rows });
});

// Create payment
router.post('/', authMiddleware, (req, res) => {
  const { name, email, usd, btc, description, addr } = req.body;
  if (!usd || usd <= 0) return res.status(400).json({ error: 'Valid amount required' });
  const id = genId();
  db.prepare('INSERT INTO payments (id, user_id, name, email, usd, btc, description, addr) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .run(id, req.userId, name || 'Anonymous', email || '', usd, btc, description, addr);
  const pmt = db.prepare('SELECT * FROM payments WHERE id = ?').get(id);
  res.json({ payment: pmt });
});

// Payment stats
router.get('/stats', authMiddleware, (req, res) => {
  const stats = db.prepare('SELECT COUNT(*) as count, SUM(usd) as revenue FROM payments WHERE user_id = ?').get(req.userId);
  res.json({ count: stats.count, revenue: stats.revenue || 0 });
});

// Delete payment
router.delete('/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM payments WHERE id = ? AND user_id = ?').run(req.params.id, req.userId);
  res.json({ success: true });
});

export default router;
