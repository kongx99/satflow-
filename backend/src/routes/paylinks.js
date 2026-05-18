import express from 'express';
import db from '../utils/setupDb.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();
const genId = () => 'pl_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

router.get('/', authMiddleware, (req, res) => {
  const rows = db.prepare('SELECT * FROM paylinks WHERE user_id = ? ORDER BY created_at DESC').all(req.userId);
  res.json({ paylinks: rows });
});

router.post('/', authMiddleware, (req, res) => {
  const { addr, amount, label, message, uri } = req.body;
  if (!addr || !uri) return res.status(400).json({ error: 'Address and URI required' });
  const id = genId();
  db.prepare('INSERT INTO paylinks (id, user_id, addr, amount, label, message, uri) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(id, req.userId, addr, amount || '', label || '', message || '', uri);
  res.json({ paylink: db.prepare('SELECT * FROM paylinks WHERE id = ?').get(id) });
});

router.delete('/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM paylinks WHERE id = ? AND user_id = ?').run(req.params.id, req.userId);
  res.json({ success: true });
});

export default router;
